import { renderHook } from '@testing-library/react-hooks';

import {
  navigatorScriptHeaders,
  ParsedNavigatorScriptsFileRow,
} from 'models/NavigatorSetup';

import { useParseCSV } from 'utils/useParseCSV';

const originalXMLHttpRequest = global.XMLHttpRequest;

let requestedUrls: string[] = [];

const mockCsvDownload = (responseText: string) => {
  requestedUrls = [];

  class MockXMLHttpRequest {
    readyState = 4;

    status = 200;

    responseText = responseText;

    onload?: () => void;

    open = jest.fn((_method: string, url: string) => {
      requestedUrls.push(url);
    });

    setRequestHeader = jest.fn();

    getResponseHeader = () => null;

    send = () => setTimeout(() => this.onload?.(), 0);
  }

  global.XMLHttpRequest =
    MockXMLHttpRequest as unknown as typeof XMLHttpRequest;
};

const SCRIPT_URL = 'https://example.com/script.csv';

const renderParse = <Row>(csv: string, headers?: string[]) => {
  mockCsvDownload(csv);
  return renderHook(() => useParseCSV<Row>(SCRIPT_URL, headers));
};

const parseNavigatorScript = async (csv: string) => {
  const { result, waitFor } = renderParse<ParsedNavigatorScriptsFileRow>(
    csv,
    navigatorScriptHeaders,
  );
  await waitFor(() => !result.current.parsing);
  return result.current.parsedData;
};

const parseWithoutHeaders = async (csv: string) => {
  const { result, waitFor } = renderParse<string[]>(csv);
  await waitFor(() => !result.current.parsing);
  return result.current.parsedData;
};

describe('useParseCSV', () => {
  afterEach(() => {
    global.XMLHttpRequest = originalXMLHttpRequest;
  });

  it('should parse a short semicolon-separated file that ends with a line break', async () => {
    const csv = [
      'Header;Sample message',
      'Greeting;Hello, how are you today?',
      'Closing;Take care, talk soon, bye',
      '',
    ].join('\r\n');

    expect(await parseNavigatorScript(csv)).toEqual([
      { header: 'Greeting', sampleMessage: 'Hello, how are you today?' },
      { header: 'Closing', sampleMessage: 'Take care, talk soon, bye' },
    ]);
  });

  it('should not return an extra row for the trailing line break', async () => {
    const csv = 'Header,Sample message\nGreeting,Hello\n';

    expect(await parseNavigatorScript(csv)).toEqual([
      { header: 'Greeting', sampleMessage: 'Hello' },
    ]);
  });
  it('reports parsing as true with no data before the download completes and false with data afterwards', async () => {
    const { result, waitFor } = renderParse<ParsedNavigatorScriptsFileRow>(
      'a,b\n1,2',
      navigatorScriptHeaders,
    );

    expect(result.current.parsing).toBe(true);
    expect(result.current.parsedData).toBeNull();

    await waitFor(() => !result.current.parsing);
    expect(result.current.parsedData).toEqual([
      { header: '1', sampleMessage: '2' },
    ]);
  });

  it('downloads the url it was given', async () => {
    await parseNavigatorScript('a,b\n1,2');

    expect(requestedUrls).toEqual([SCRIPT_URL]);
  });

  it('keys rows by the supplied header names regardless of the names in the file', async () => {
    expect(
      await parseNavigatorScript('Own one,Own two\nfoo,bar\nbaz,qux'),
    ).toEqual([
      { header: 'foo', sampleMessage: 'bar' },
      { header: 'baz', sampleMessage: 'qux' },
    ]);
  });

  it('consumes the first row of the file as the header and not as a data row', async () => {
    expect(await parseNavigatorScript('first,row\nsecond,row')).toEqual([
      { header: 'second', sampleMessage: 'row' },
    ]);
  });

  it('detects a semicolon delimiter and keeps commas inside message cells', async () => {
    expect(
      await parseNavigatorScript(
        'Header;Sample message\r\nGreeting;Hello, there\r\nBye;See you, soon',
      ),
    ).toEqual([
      { header: 'Greeting', sampleMessage: 'Hello, there' },
      { header: 'Bye', sampleMessage: 'See you, soon' },
    ]);
  });

  it('maps a third column to an empty-string key', async () => {
    expect(
      await parseNavigatorScript(
        'Header,Sample message,Extra\nGreeting,Hello,Y',
      ),
    ).toEqual([{ header: 'Greeting', sampleMessage: 'Hello', '': 'Y' }]);
  });

  it('reads header and sampleMessage from a row with more columns than supplied headers', async () => {
    const data = await parseNavigatorScript('h1,h2,h3,h4\nGreeting,Hello,X,Y');

    const [row] = data ?? [];

    expect(data).toHaveLength(1);
    expect(row.header).toBe('Greeting');
    expect(row.sampleMessage).toBe('Hello');
  });

  it('keeps commas inside quoted fields intact', async () => {
    expect(
      await parseNavigatorScript('h1,h2\n"Hello, world","Dear user, welcome"'),
    ).toEqual([
      { header: 'Hello, world', sampleMessage: 'Dear user, welcome' },
    ]);
  });

  it('keeps newlines inside quoted fields intact', async () => {
    expect(
      await parseNavigatorScript('h1,h2\n"line one\nline two",plain'),
    ).toEqual([{ header: 'line one\nline two', sampleMessage: 'plain' }]);
  });

  it('unescapes doubled quotes inside quoted fields', async () => {
    expect(await parseNavigatorScript('h1,h2\n"say ""hi""",x')).toEqual([
      { header: 'say "hi"', sampleMessage: 'x' },
    ]);
  });

  it('adds no phantom row for input without a trailing newline', async () => {
    expect(await parseNavigatorScript('h1,h2\nfoo,bar')).toHaveLength(1);
  });

  it('returns arrays of cells, header row included, when no headers are supplied', async () => {
    expect(await parseWithoutHeaders('h1,h2\nfoo,bar')).toEqual([
      ['h1', 'h2'],
      ['foo', 'bar'],
    ]);
  });
});
