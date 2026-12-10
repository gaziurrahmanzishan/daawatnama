// Small line icons for the marketing site (24px grid, 1.7 stroke). Drawn by us; no icon font.
const PATHS: Record<string, React.ReactNode> = {
  link: <><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1.2 1.2" /><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2" /></>,
  family: <><circle cx="8" cy="7.5" r="2.6" /><circle cx="16.5" cy="8.5" r="2.1" /><path d="M3.5 19c.4-3.3 2.2-5.2 4.5-5.2s4.1 1.9 4.5 5.2" /><path d="M13.4 14.6c.9-.8 1.9-1.2 3.1-1.2 2 0 3.5 1.6 3.9 4.6" /></>,
  check: <><rect x="3.5" y="4.5" width="17" height="16" rx="3" /><path d="M3.5 9.5h17M8 2.8v3.4M16 2.8v3.4" /><path d="m8.6 15 2.3 2.2 4.6-4.6" /></>,
  heart: <><path d="M12 20s-7.5-4.4-7.5-10.1A4.2 4.2 0 0 1 12 7.4a4.2 4.2 0 0 1 7.5 2.5C19.5 15.6 12 20 12 20Z" /></>,
  plate: <><circle cx="12" cy="12" r="7.5" /><circle cx="12" cy="12" r="4" /><path d="M2.5 4v5.5a1.5 1.5 0 0 0 3 0V4M4 9.5V20M21.5 4c-1.7 1-2.5 3-2.5 6h2.5v10" /></>,
  send: <><path d="m21 3.5-8.2 17-2.7-7.1L3 10.7 21 3.5Z" /><path d="M10.1 13.4 21 3.5" /></>,
  pin: <><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z" /><circle cx="12" cy="10" r="2.4" /></>,
  photo: <><rect x="3" y="4.5" width="18" height="15" rx="3" /><circle cx="9" cy="10" r="1.8" /><path d="m4 18 5.2-5 3.8 3.4 3-2.6L20.5 17.5" /></>,
  mic: <><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7" /></>,
  tick: <><circle cx="12" cy="12" r="9" /><path d="m8 12.3 2.7 2.7L16.2 9.5" /></>,
  arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
  spark: <><path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8" /></>,
  shield: <><path d="M12 3 5 6v5.5c0 4.4 3 8 7 9.5 4-1.5 7-5.1 7-9.5V6l-7-3Z" /><path d="m9 12 2.2 2.2L15.5 10" /></>,
};

export default function Icon({ name, className = "h-6 w-6" }: { name: keyof typeof PATHS | string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      {PATHS[name]}
    </svg>
  );
}
