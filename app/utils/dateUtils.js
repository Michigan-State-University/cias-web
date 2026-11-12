import dayjs from 'dayjs';

const MILISECONDS_IN_SECOND = 1000;
const SECONDS_IN_MINUTE = 60;
const MINUTES_IN_HOUR = 60;
const HOURS_IN_DAY = 24;

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

export const getDiffBetweenDatesInDays = (startDate, endDate) => {
  const diffTime = Math.abs(startDate - endDate);
  return Math.ceil(
    diffTime /
      (MILISECONDS_IN_SECOND *
        SECONDS_IN_MINUTE *
        MINUTES_IN_HOUR *
        HOURS_IN_DAY),
  );
};

// new Date('2026-11-10') is UTC midnight, which is Nov 9 anywhere west of UTC
export const parseLocalDate = (value) => {
  if (!value) return null;
  if (value instanceof Date) return value;
  const iso = value.match(ISO_DATE);
  if (iso) return new Date(+iso[1], +iso[2] - 1, +iso[3]);
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

export const formatLocalDate = (date) => dayjs(date).format('YYYY-MM-DD');

export const dayOfWeekAsString = (dayIndex) =>
  ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][dayIndex] || '';
