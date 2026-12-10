/** Small line icons for the day's timeline. Drawn in currentColor. */
export const SCHEDULE_ICONS = ["lantern", "mosque", "rings", "dinner", "palki", "holud", "music", "cake", "balloon", "camera", "car", "star"] as const;

export const ICON_LABEL: Record<string, { bn: string; en: string }> = {
  lantern: { bn: "লণ্ঠন", en: "Lantern" }, mosque: { bn: "মসজিদ", en: "Mosque" }, rings: { bn: "আংটি", en: "Rings" },
  dinner: { bn: "খাবার", en: "Dinner" }, palki: { bn: "পালকি", en: "Palki" }, holud: { bn: "হলুদ", en: "Turmeric" },
  music: { bn: "গান", en: "Music" }, cake: { bn: "কেক", en: "Cake" }, balloon: { bn: "বেলুন", en: "Balloon" },
  camera: { bn: "ছবি", en: "Photos" }, car: { bn: "গাড়ি", en: "Car" }, star: { bn: "তারা", en: "Star" },
};

export default function ScheduleIcon({ name, className = "h-7 w-7" }: { name: string; className?: string }) {
  const p = { fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const paths: Record<string, React.ReactNode> = {
    lantern: <><path {...p} d="M12 2v2M9 4h6l1 3H8l1-3Z" /><path {...p} d="M8 7c-1 2-1 8 0 10h8c1-2 1-8 0-10" /><path {...p} d="M12 9c1 1.5 1 3.5 0 5-1-1.5-1-3.5 0-5Z" /><path {...p} d="M9 17l-1 3h8l-1-3" /></>,
    mosque: <><path {...p} d="M12 3v2M7 12a5 5 0 0 1 10 0" /><path {...p} d="M5 12h14v9H5zM10 21v-4a2 2 0 0 1 4 0v4" /><path {...p} d="M3 21V9l1-2 1 2v12M19 21V9l1-2 1 2v12" /></>,
    rings: <><circle {...p} cx="9" cy="14" r="5" /><circle {...p} cx="15" cy="14" r="5" /><path {...p} d="M13 6l2-3 2 3-2 2z" /></>,
    dinner: <><path {...p} d="M3 18h18M5 18a7 7 0 0 1 14 0" /><path {...p} d="M12 9V7M10 7h4" /><path {...p} d="M4 21h16" /></>,
    palki: <><path {...p} d="M2 8h20" /><path {...p} d="M7 8l1-3h8l1 3" /><path {...p} d="M7 8v10h10V8M10 18v-6h4v6" /><path {...p} d="M7 18l-2 3M17 18l2 3" /></>,
    holud: <><path {...p} d="M5 12h14a7 7 0 0 1-14 0Z" /><path {...p} d="M8 9c0-2 2-2 2-4M12 9c0-2 2-2 2-4" /><path {...p} d="M9 20h6" /></>,
    music: <><path {...p} d="M9 18V5l11-2v13" /><circle {...p} cx="6.5" cy="18" r="2.5" /><circle {...p} cx="17.5" cy="16" r="2.5" /></>,
    cake: <><path {...p} d="M4 21h16M5 21v-7h14v7M5 17c2 1 3-1 4.5 0s3 1 4.5 0 3-1 5 0" /><path {...p} d="M8 14v-3M12 14v-3M16 14v-3M8 8.5c0-1 .5-1.5 0-2.5M12 8.5c0-1 .5-1.5 0-2.5M16 8.5c0-1 .5-1.5 0-2.5" /></>,
    balloon: <><path {...p} d="M12 3a6 6 0 0 1 6 6c0 4-3.5 7-6 7s-6-3-6-7a6 6 0 0 1 6-6Z" /><path {...p} d="M11 16l1 1.5 1-1.5M12 17.5c-1 1.5 1 2.5 0 4" /></>,
    camera: <><path {...p} d="M3 8h4l2-3h6l2 3h4v12H3z" /><circle {...p} cx="12" cy="13" r="4" /></>,
    car: <><path {...p} d="M3 16v-4l2-5h14l2 5v4H3Z" /><path {...p} d="M3 12h18" /><circle {...p} cx="7" cy="17" r="2" /><circle {...p} cx="17" cy="17" r="2" /></>,
    star: <path {...p} d="m12 3 2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z" />,
  };
  return <svg viewBox="0 0 24 24" className={className} aria-hidden>{paths[name] ?? paths.star}</svg>;
}
