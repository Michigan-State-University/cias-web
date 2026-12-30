/**
 * @jest-environment ./internals/testing/timezoneEnvironment.js
 */

import { formatLocalDate, parseLocalDate } from 'utils/dateUtils';
import { TEST_TIMEZONES, useTestTimezone } from 'utils/testUtils/timezone';

// Includes the 2026 DST changes in the US (Mar 8, Nov 1), Europe (Mar 29, Oct 25) and New Zealand (Apr 5, Sep 27)
const DAYS = [
  '2026-11-20',
  '2017-11-25',
  '1990-01-01',
  '2024-02-29',
  '2026-03-08',
  '2026-11-01',
  '2026-03-29',
  '2026-10-25',
  '2026-04-05',
  '2026-09-27',
];

const toLocalDate = (day) => {
  const [year, month, date] = day.split('-').map(Number);
  return new Date(year, month - 1, date);
};

describe('dateUtils', () => {
  describe.each(TEST_TIMEZONES)('in %s', (timezone, novemberOffset) => {
    useTestTimezone(timezone, novemberOffset);

    it('runs in the time zone', () => {
      expect(new Date(2026, 10, 20).getTimezoneOffset()).toBe(novemberOffset);
    });

    it.each(DAYS)('formats a pick of %s as that day', (day) => {
      expect(formatLocalDate(toLocalDate(day))).toBe(day);
    });

    it.each(DAYS)('parses %s as that local day', (day) => {
      expect(parseLocalDate(day)).toEqual(toLocalDate(day));
    });

    it('parses the legacy Date#toDateString format as that day', () => {
      expect(parseLocalDate('Fri Nov 20 2026')).toEqual(new Date(2026, 10, 20));
    });
  });

  describe('parseLocalDate', () => {
    it('returns a Date unchanged', () => {
      const date = new Date(2026, 10, 20, 10, 30);

      expect(parseLocalDate(date)).toEqual(date);
    });

    it.each([null, undefined, '', 'not a date'])(
      'returns null for %p',
      (value) => {
        expect(parseLocalDate(value)).toBeNull();
      },
    );
  });
});
