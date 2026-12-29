import { renderHook } from '@testing-library/react-hooks';

import {
  navigatorScriptHeaders,
  ParsedNavigatorScriptsFileRow,
} from 'models/NavigatorSetup';

import { useParseCSV } from 'utils/useParseCSV';

const originalXMLHttpRequest = global.XMLHttpRequest;

const mockCsvDownload = (responseText: string) => {
  class MockXMLHttpRequest {
    readyState = 4;

    status = 200;

    responseText = responseText;

    onload?: () => void;

    open = jest.fn();

    setRequestHeader = jest.fn();

    getResponseHeader = () => null;

    send = () => setTimeout(() => this.onload?.(), 0);
  }

  global.XMLHttpRequest =
    MockXMLHttpRequest as unknown as typeof XMLHttpRequest;
};

const parseNavigatorScript = async (csv: string) => {
  mockCsvDownload(csv);
  const { result, waitFor } = renderHook(() =>
    useParseCSV<ParsedNavigatorScriptsFileRow>(
      'https://example.com/script.csv',
      navigatorScriptHeaders,
    ),
  );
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
});
