type TimezoneGlobal = typeof globalThis & {
  setTestTimezone?: (timezone: string) => void;
};

const setTimezone = (timezone: string) => {
  const { setTestTimezone } = globalThis as TimezoneGlobal;
  if (!setTestTimezone) {
    throw new Error(
      'Add "@jest-environment ./internals/testing/timezoneEnvironment.js" to the test file docblock',
    );
  }
  setTestTimezone(timezone);
};

// Node runs a misspelt zone as UTC, and a broken harness never switches at all
const expectTimezone = (timezone: string, novemberOffset: number) => {
  const offset = new Date(2026, 10, 20).getTimezoneOffset();
  if (offset !== novemberOffset) {
    throw new Error(
      `Expected ${timezone} (November offset ${novemberOffset}), but the offset is ${offset}`,
    );
  }
};

// November offsets, as returned by Date#getTimezoneOffset
export const TEST_TIMEZONES: [string, number][] = [
  ['UTC', 0],
  ['Pacific/Honolulu', 600],
  ['America/Detroit', 300],
  ['Europe/Warsaw', -60],
  ['Asia/Kolkata', -330],
  ['Asia/Ho_Chi_Minh', -420],
  ['Pacific/Auckland', -780],
];

export const useTestTimezone = (timezone: string, novemberOffset: number) => {
  beforeAll(() => {
    setTimezone(timezone);
    expectTimezone(timezone, novemberOffset);
  });
  afterAll(() => setTimezone('UTC'));
};
