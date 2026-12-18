// Small date helpers. The rest of the code only deals with clean dates.

const IST_OFFSET_MINUTES = 330; // +05:30

// Turns "2026-12-17" or "17/12/2026" into "2026-12-17".
// The slash format is read day first (DD/MM/YYYY). Returns null if it is not a real date.
export function toIsoDate(text) {
  if (typeof text !== 'string') return null;
  const value = text.trim();

  let year, month, day;
  const isoMatch = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const slashMatch = value.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);

  if (isoMatch) {
    [, year, month, day] = isoMatch;
  } else if (slashMatch) {
    [, day, month, year] = slashMatch;
  } else {
    return null;
  }

  // Reject things like 31/02/2026
  const check = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  const isRealDate =
    check.getUTCFullYear() === Number(year) &&
    check.getUTCMonth() === Number(month) - 1 &&
    check.getUTCDate() === Number(day);

  return isRealDate ? `${year}-${month}-${day}` : null;
}

// Reads a date and time that includes a timezone, like "2026-12-28T17:30:00+05:30" or "...Z".
// Returns a Date, or null. A time with no timezone is rejected on purpose.
export function parseDateTime(text) {
  if (typeof text !== 'string') return null;
  const value = text.trim();
  const shape = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/;
  if (!shape.test(value) || !toIsoDate(value.slice(0, 10))) return null;

  const time = Date.parse(value);
  return Number.isNaN(time) ? null : new Date(time);
}

// Writes a Date as "2026-12-22T18:00:00+05:30" (India time) so every time looks the same.
export function formatIst(date) {
  const shifted = new Date(date.getTime() + IST_OFFSET_MINUTES * 60 * 1000);
  return shifted.toISOString().replace(/\.\d{3}Z$/, '+05:30');
}
