export const calendarWeekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const calendarMonths = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
export const yearCodes = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];

const monthLengths = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const regularMonthOffsets = [0, 3, 3, 6, 1, 4, 6, 2, 5, 0, 3, 5];

export function isGregorianLeapYear(year) {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}

export function daysInCalendarMonth(year, month) {
  return monthLengths[month - 1] + Number(month === 2 && isGregorianLeapYear(year));
}

export function yearStartWeekday(year) {
  const previous = year - 1;
  return (previous + Math.floor(previous / 4) - Math.floor(previous / 100) + Math.floor(previous / 400) + 1) % 7;
}

export function monthStartWeekday(yearStart, month, leap) {
  return (yearStart + regularMonthOffsets[month - 1] + Number(leap && month > 2)) % 7;
}

export function lookupCalendarDate(year, month, day) {
  if (!Number.isInteger(year) || year < 1 || year > 9999
    || !Number.isInteger(month) || month < 1 || month > 12
    || !Number.isInteger(day) || day < 1 || day > daysInCalendarMonth(year, month)) return null;

  const yearStart = yearStartWeekday(year);
  const leap = isGregorianLeapYear(year);
  const monthStart = monthStartWeekday(yearStart, month, leap);
  return { yearStart, leap, monthStart, weekday: (monthStart + day - 1) % 7 };
}

export function makeYearRows(firstYear, span) {
  return Array.from({ length: span / 10 }, (_, row) => Array.from({ length: 10 }, (_, column) => {
    const year = firstYear + row * 10 + column;
    const code = yearCodes[yearStartWeekday(year)];
    return { year, code: code + (isGregorianLeapYear(year) ? '*' : '') };
  }));
}

export const monthStarts = calendarMonths.map((_, index) => yearCodes.map((_, yearStart) => {
  const ordinary = calendarWeekdays[monthStartWeekday(yearStart, index + 1, false)].slice(0, 3);
  const leap = calendarWeekdays[monthStartWeekday(yearStart, index + 1, true)].slice(0, 3);
  return ordinary === leap ? ordinary : `${ordinary} / ${leap}`;
}));

export const dateGrid = calendarWeekdays.map((_, weekday) => calendarWeekdays.map((_, monthStart) => {
  const firstDate = (weekday - monthStart + 7) % 7 + 1;
  const dates = [];
  for (let day = firstDate; day <= 31; day += 7) dates.push(day);
  return dates;
}));

export function chartStartForYear(year, span) {
  return Math.min(Math.floor((year - 1) / span) * span + 1, 10000 - span);
}
