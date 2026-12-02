// Dates are always computed in India time. Vercel servers run in UTC, so
// `new Date().toISOString()` returns *yesterday* between 00:00 and 05:30 IST,
// which used to mark attendance on the wrong day.
const TIME_ZONE = "Asia/Kolkata";

/** Today's date in IST as YYYY-MM-DD. */
export function todayIST(date = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
}

/** Current month in IST as YYYY-MM. */
export function monthIST(date = new Date()) {
  return todayIST(date).slice(0, 7);
}

/** First day of the current IST month as YYYY-MM-DD. */
export function monthStartIST(date = new Date()) {
  return `${monthIST(date)}-01`;
}

/** Greeting that matches the time of day in IST. */
export function greetingIST(date = new Date()) {
  const hour = Number(new Intl.DateTimeFormat("en-GB", { timeZone: TIME_ZONE, hour: "numeric", hour12: false }).format(date));
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

/** Human friendly date, e.g. 2 Dec 2026. Accepts YYYY-MM-DD. */
export function formatDate(value: string | null | undefined) {
  if (!value) return "—";
  const parsed = new Date(`${value.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return value;
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(parsed);
}
