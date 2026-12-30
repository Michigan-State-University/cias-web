import CSVFileValidator from 'csv-file-validator';

import { navigatorScriptConfig } from 'models/NavigatorSetup';

const makeFile = (content: string) =>
  new File([content], 'script.csv', { type: 'text/csv' });

const validate = (content: string) =>
  CSVFileValidator(makeFile(content), navigatorScriptConfig);

describe('CSVFileValidator with navigatorScriptConfig', () => {
  it('accepts a two-column file with the correct headers', async () => {
    const { inValidData } = await validate(
      'Header,Sample message\nGreeting,Hello there\nFarewell,Goodbye',
    );

    expect(inValidData).toEqual([]);
  });

  it('returns the data rows keyed by the configured input names', async () => {
    const { data } = await validate(
      'Header,Sample message\nGreeting,Hello there\nFarewell,Goodbye',
    );

    expect(data).toEqual([
      { header: 'Greeting', sampleMessage: 'Hello there' },
      { header: 'Farewell', sampleMessage: 'Goodbye' },
    ]);
  });

  it('accepts quoted cells that contain commas', async () => {
    const { inValidData, data } = await validate(
      'Header,Sample message\nGreeting,"Hello, there"',
    );

    expect(inValidData).toEqual([]);
    expect(data).toEqual([
      { header: 'Greeting', sampleMessage: 'Hello, there' },
    ]);
  });

  it('reports both header names when they are wrong', async () => {
    const { inValidData } = await validate('Title,Body\nGreeting,Hello there');

    expect(inValidData).toEqual([
      {
        rowIndex: 1,
        columnIndex: 1,
        message:
          'Header name Title is not correct or missing in the 1 row / 1 column. The Header name should be Header',
      },
      {
        rowIndex: 1,
        columnIndex: 2,
        message:
          'Header name Body is not correct or missing in the 1 row / 2 column. The Header name should be Sample message',
      },
    ]);
  });

  it('reports only the wrong header name when one header is wrong', async () => {
    const { inValidData } = await validate(
      'Header,Message\nGreeting,Hello there',
    );

    expect(inValidData).toEqual([
      {
        rowIndex: 1,
        columnIndex: 2,
        message:
          'Header name Message is not correct or missing in the 1 row / 2 column. The Header name should be Sample message',
      },
    ]);
  });

  it('reports a field count mismatch when a row has too many fields', async () => {
    const { inValidData } = await validate(
      'Header,Sample message\nGreeting,Hello there,extra',
    );

    expect(inValidData).toEqual([
      {
        rowIndex: 1,
        message:
          'Number of fields mismatch: expected 2 fields but parsed 3. In the row 1',
      },
    ]);
  });

  it('reports a field count mismatch when a row has too few fields', async () => {
    const { inValidData } = await validate('Header,Sample message\nGreeting');

    expect(inValidData).toEqual([
      {
        rowIndex: 1,
        message:
          'Number of fields mismatch: expected 2 fields but parsed 1. In the row 1',
      },
    ]);
  });

  it('reports a required error when a required cell is empty', async () => {
    const { inValidData } = await validate('Header,Sample message\nGreeting,');

    expect(inValidData).toEqual([
      {
        rowIndex: 2,
        columnIndex: 2,
        message: 'Sample message is required in the 2 row / 2 column',
      },
    ]);
  });

  it('reports the row of an empty required cell in a later row', async () => {
    const { inValidData } = await validate(
      'Header,Sample message\nGreeting,Hello\n,Missing header',
    );

    expect(inValidData).toEqual([
      {
        rowIndex: 3,
        columnIndex: 1,
        message: 'Header is required in the 3 row / 1 column',
      },
    ]);
  });

  it('skips blank lines between rows', async () => {
    const { inValidData, data } = await validate(
      'Header,Sample message\n\nGreeting,Hello there\n\n\nFarewell,Goodbye\n',
    );

    expect(inValidData).toEqual([]);
    expect(data).toHaveLength(2);
  });

  it('skips a trailing blank line', async () => {
    const { inValidData, data } = await validate(
      'Header,Sample message\nGreeting,Hello there\n\n',
    );

    expect(inValidData).toEqual([]);
    expect(data).toHaveLength(1);
  });
});
