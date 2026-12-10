"use client";

import type { Design } from "@/designs/registry";
import { eventStart, formatDate, formatTime, t, UI } from "@/lib/i18n";
import type { EventItem, Lang } from "@/lib/types";

function gcalLink(e: EventItem, title: string) {
  const start = eventStart(e.date, e.time);
  const end = e.endTime ? eventStart(e.date, e.endTime) : new Date(start.getTime() + 3 * 3600000);
  const f = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const q = new URLSearchParams({
    action: "TEMPLATE",
    text: `${t(e.title, "en")} · ${title}`,
    dates: `${f(start)}/${f(end)}`,
    location: `${t(e.venueName, "en")}, ${t(e.address, "en")}`,
  });
  return `https://calendar.google.com/calendar/render?${q}`;
}

function mapsLink(e: EventItem) {
  if (e.lat && e.lng) return `https://www.google.com/maps/dir/?api=1&destination=${e.lat},${e.lng}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${t(e.venueName, "en")} ${t(e.address, "en")}`)}`;
}

function osmEmbed(lat: number, lng: number) {
  const d = 0.006;
  return `https://www.openstreetmap.org/export/embed.html?bbox=${lng - d}%2C${lat - d}%2C${lng + d}%2C${lat + d}&layer=mapnik&marker=${lat}%2C${lng}`;
}

export default function Events({ events, lang, design, showMap, coupleTitle }: { events: EventItem[]; lang: Lang; design: Design; showMap: boolean; coupleTitle: string }) {
  const c = design.colors;
  const sorted = [...events].sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
  return (
    <div className="mt-8 space-y-6">
      {sorted.map((e) => (
        <article key={e.id} className="overflow-hidden rounded-3xl border" style={{ borderColor: c.line, background: c.surface }}>
          <div className="p-6 text-center">
            <h3 className="text-2xl" style={{ fontFamily: "var(--f-heading)", color: c.accent }}>{t(e.title, lang)}</h3>
            <p className="mt-3">{formatDate(e.date, lang)}</p>
            <p className="text-sm" style={{ color: c.muted }}>
              {formatTime(e.time, lang)}{e.endTime ? ` – ${formatTime(e.endTime, lang)}` : ""}
            </p>
            <p className="mt-4 text-lg" style={{ fontFamily: "var(--f-heading)" }}>{t(e.venueName, lang)}</p>
            <p className="text-sm" style={{ color: c.muted }}>{t(e.address, lang)}</p>
            {e.dressCode && t(e.dressCode, lang) && (
              <p className="mt-3 text-sm"><span style={{ color: c.muted }}>{t(UI.dressCode, lang)}:</span> {t(e.dressCode, lang)}</p>
            )}
            {e.note && t(e.note, lang) && <p className="mt-2 text-sm italic" style={{ color: c.muted }}>{t(e.note, lang)}</p>}
            <div className="mt-5 flex flex-wrap justify-center gap-2 text-sm">
              <a href={mapsLink(e)} target="_blank" rel="noreferrer" className={design.skin?.button ? `fabric-btn ${design.skin.button}`+" px-4 py-2" : "rounded-full px-4 py-2"} style={{ background: c.accent, color: design.dark ? c.bg : "#fff" }}>
                {t(UI.directions, lang)}
              </a>
              <a href={gcalLink(e, coupleTitle)} target="_blank" rel="noreferrer" className={design.skin?.button ? `fabric-btn ghost ${design.skin.button}`+" px-4 py-2" : "rounded-full border px-4 py-2"} style={{ borderColor: c.accent, color: c.accent }}>
                {t(UI.addToCalendar, lang)}
              </a>
            </div>
          </div>
          {showMap && !design.skin && e.lat && e.lng ? (
            <iframe title={t(e.venueName, "en")} src={osmEmbed(e.lat, e.lng)} className="h-48 w-full border-0" loading="lazy" style={{ filter: design.dark ? "invert(0.9) hue-rotate(180deg)" : undefined }} />
          ) : null}
        </article>
      ))}
    </div>
  );
}
