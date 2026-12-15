import { DF, R, hol } from "../data/menu.js";
import { getMealSections } from "./dishes.js";

const MEAL_TIMING_INDEX = {
  breakfast: 0,
  lunch: 1,
  snacks: 2,
  dinner: 3
};

const MEAL_LABELS = {
  breakfast: "Breakfast",
  lunch: "Lunch",
  snacks: "Evening snacks",
  dinner: "Dinner"
};

function pad2(n) {
  return String(n).padStart(2, "0");
}

function formatIcsLocal(date) {
  return (
    `${date.getFullYear()}${pad2(date.getMonth() + 1)}${pad2(date.getDate())}` +
    `T${pad2(date.getHours())}${pad2(date.getMinutes())}00`
  );
}

function formatIcsUtc(date) {
  return (
    `${date.getUTCFullYear()}${pad2(date.getUTCMonth() + 1)}${pad2(date.getUTCDate())}` +
    `T${pad2(date.getUTCHours())}${pad2(date.getUTCMinutes())}${pad2(date.getUTCSeconds())}Z`
  );
}

function escapeIcsText(text) {
  return String(text || "")
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

function buildMealSummaryText(menuRow, mealKey) {
  const sections = getMealSections(menuRow, mealKey);
  if (!sections.length) return "";
  return sections
    .map((sec) => `${sec.title}: ${sec.items.map((item) => item.raw).join(", ")}`)
    .join("\n");
}

function buildVEvent({ uid, stamp, start, end, summary, description, alarmDesc }) {
  return [
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${formatIcsLocal(start)}`,
    `DTEND:${formatIcsLocal(end)}`,
    `SUMMARY:${escapeIcsText(summary)}`,
    `DESCRIPTION:${escapeIcsText(description)}`,
    "LOCATION:Boys Hostel Mess",
    "PRIORITY:1",
    "STATUS:CONFIRMED",
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escapeIcsText(alarmDesc || summary)}`,
    "TRIGGER:PT0M",
    "END:VALARM",
    "END:VEVENT"
  ].join("\r\n");
}

/**
 * Builds an RFC 5545 .ics calendar payload with:
 * 1) A night-before reminder at 9:00 PM (if still in the future), and
 * 2) An exact meal-time reminder (weekday vs Sunday holiday timings).
 */
export function buildReminderIcs({
  date,
  mealKey,
  menuRow,
  dishName = "",
  now = new Date(),
  nightHour = 21,
  nightMinute = 0
}) {
  const timingIndex = MEAL_TIMING_INDEX[mealKey];
  if (timingIndex === undefined) {
    throw new Error(`Unknown mealKey: ${mealKey}`);
  }

  const dw = date.getDay();
  const dayName = DF[dw];
  const mealLabel = MEAL_LABELS[mealKey];
  const ranges = dw === 0 ? hol : R;
  const startMins = ranges[timingIndex][0];
  const startHour = Math.floor(startMins / 60);
  const startMinute = startMins % 60;

  const mealStart = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    startHour,
    startMinute,
    0
  );
  const mealEnd = new Date(mealStart.getTime() + 30 * 60000);

  const nightBeforeStart = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate() - 1,
    nightHour,
    nightMinute,
    0
  );
  const nightBeforeEnd = new Date(nightBeforeStart.getTime() + 15 * 60000);

  const stamp = formatIcsUtc(now);
  const dateTag = `${date.getFullYear()}${pad2(date.getMonth() + 1)}${pad2(date.getDate())}`;
  const cleanDish = dishName.trim();
  const mealMenuText = buildMealSummaryText(menuRow, mealKey);

  const mealSummary = cleanDish
    ? `${cleanDish} · Mess ${mealLabel}`
    : `Mess ${mealLabel} (${dayName})`;

  const mealDesc = cleanDish
    ? `Reminder for ${cleanDish} during ${dayName}'s ${mealLabel}.\n\n${mealMenuText}`
    : `${dayName}'s ${mealLabel} menu:\n\n${mealMenuText}`;

  const events = [];

  if (nightBeforeStart.getTime() > now.getTime()) {
    const nightSummary = cleanDish
      ? `Tomorrow ${mealLabel}: ${cleanDish}`
      : `Tomorrow's Mess ${mealLabel} (${dayName})`;
    const nightDesc = cleanDish
      ? `Heads up! ${cleanDish} is on tomorrow's ${mealLabel} (${dayName}).\n\n${mealMenuText}`
      : `Heads up for tomorrow's ${dayName} ${mealLabel}:\n\n${mealMenuText}`;

    events.push(
      buildVEvent({
        uid: `whatsfood-${dateTag}-${mealKey}-night@whats-food`,
        stamp,
        start: nightBeforeStart,
        end: nightBeforeEnd,
        summary: nightSummary,
        description: nightDesc,
        alarmDesc: nightSummary
      })
    );
  }

  events.push(
    buildVEvent({
      uid: `whatsfood-${dateTag}-${mealKey}-meal@whats-food`,
      stamp,
      start: mealStart,
      end: mealEnd,
      summary: mealSummary,
      description: mealDesc,
      alarmDesc: mealSummary
    })
  );

  const slugPart = cleanDish
    ? cleanDish.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")
    : mealKey;

  const icsContent = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//WhatsFood//Hostel Mess Menu//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    ...events,
    "END:VCALENDAR",
    ""
  ].join("\r\n");

  return {
    filename: `mess-${slugPart}-${dateTag}.ics`,
    icsContent,
    eventCount: events.length
  };
}

export function triggerReminderDownload(options) {
  const { filename, icsContent, eventCount } = buildReminderIcs(options);
  const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return { filename, eventCount };
}
