// A senior's week is a list like [{ day: 1, hour: 19 }], meaning Mondays at 7 PM.
// Days use JavaScript's numbers, where Sunday is 0. All hours are India time.
export const DAYS = [
  { id: 1, short: "Mon", name: "Monday" },
  { id: 2, short: "Tue", name: "Tuesday" },
  { id: 3, short: "Wed", name: "Wednesday" },
  { id: 4, short: "Thu", name: "Thursday" },
  { id: 5, short: "Fri", name: "Friday" },
  { id: 6, short: "Sat", name: "Saturday" },
  { id: 0, short: "Sun", name: "Sunday" },
];

// 8 AM to 11 PM. Keep in step with the limits in backend/src/models/Mentor.js
export const HOURS = Array.from({ length: 16 }, (_, index) => index + 8);

export const formatHour = (hour) => `${hour % 12 || 12} ${hour % 24 < 12 ? "AM" : "PM"}`;

// Joins neighbouring hours, so 7 PM and 8 PM read as "7 PM to 9 PM"
export function describeDay(hours, dayId) {
  const starts = hours
    .filter((item) => item.day === dayId)
    .map((item) => item.hour)
    .sort((a, b) => a - b);

  const blocks = [];
  for (const hour of starts) {
    const last = blocks[blocks.length - 1];
    if (last && last.end === hour) last.end = hour + 1;
    else blocks.push({ start: hour, end: hour + 1 });
  }

  return blocks.map(({ start, end }) => `${formatHour(start)} to ${formatHour(end)}`).join(", ");
}

// These read a real moment, such as a booking, and show it in India time
const india = (time, options) =>
  new Date(time).toLocaleString("en-US", { timeZone: "Asia/Kolkata", ...options });

export const formatDate = (time) =>
  `${india(time, { weekday: "short" })}, ${india(time, { day: "numeric" })} ${india(time, { month: "short" })}`;

export const formatTime = (time) =>
  india(time, { hour: "numeric", minute: "2-digit" }).replace(":00", "");

// "Fri, 25 Dec, 7 PM to 8 PM"
export const describeTime = (time, minutes) =>
  `${formatDate(time)}, ${formatTime(time)} to ${formatTime(new Date(time).getTime() + minutes * 60000)}`;
