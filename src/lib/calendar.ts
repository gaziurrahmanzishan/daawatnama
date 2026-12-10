import { eventStart, t } from "./i18n";
import type { EventItem } from "./types";

const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

function range(e: EventItem) {
  const start = eventStart(e.date, e.time);
  const end = e.endTime ? eventStart(e.date, e.endTime) : new Date(start.getTime() + 3 * 3600000);
  return { start, end };
}

/** Google Calendar "add event" link. */
export function gcalLink(e: EventItem, title: string) {
  const { start, end } = range(e);
  const q = new URLSearchParams({
    action: "TEMPLATE",
    text: `${t(e.title, "en")} · ${title}`,
    dates: `${stamp(start)}/${stamp(end)}`,
    location: `${t(e.venueName, "en")}, ${t(e.address, "en")}`,
  });
  return `https://calendar.google.com/calendar/render?${q}`;
}

/** An .ics file (Apple Calendar, Outlook, phones) as a data URL, one VEVENT per event. */
export function icsHref(events: EventItem[], title: string) {
  const esc = (s: string) => s.replace(/[\\,;]/g, (m) => `\\${m}`).replace(/\n/g, "\\n");
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Daawatnama//Invitation//EN", "CALSCALE:GREGORIAN"];
  for (const e of events) {
    const { start, end } = range(e);
    lines.push(
      "BEGIN:VEVENT",
      `UID:${e.id}-${e.date}@daawatnama`,
      `DTSTAMP:${stamp(new Date())}`,
      `DTSTART:${stamp(start)}`,
      `DTEND:${stamp(end)}`,
      `SUMMARY:${esc(`${t(e.title, "en")} · ${title}`)}`,
      `LOCATION:${esc(`${t(e.venueName, "en")}, ${t(e.address, "en")}`)}`,
      "BEGIN:VALARM", "TRIGGER:-P1D", "ACTION:DISPLAY", "DESCRIPTION:Reminder", "END:VALARM",
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR");
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(lines.join("\r\n"))}`;
}

/** Directions in Google Maps (opens the app on phones). */
export function mapsLink(e: EventItem) {
  if (e.lat && e.lng) return `https://www.google.com/maps/dir/?api=1&destination=${e.lat},${e.lng}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${t(e.venueName, "en")} ${t(e.address, "en")}`)}`;
}
