export default function Logo({ className = "", lang = "bn" }: { className?: string; lang?: "bn" | "en" }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <svg viewBox="0 0 40 40" className="h-9 w-9" aria-hidden>
        <path d="M4 12 L20 3 L36 12 V32 a4 4 0 0 1 -4 4 H8 a4 4 0 0 1 -4 -4 Z" fill="#c2361f" />
        <path d="M4 12 L20 23 L36 12" fill="none" stroke="#faf5ec" strokeWidth="2" />
        <circle cx="20" cy="23" r="6" fill="#e9a826" />
        <path d="M20 19.5 c-2 2 -2 5 0 7 c2 -2 2 -5 0 -7z" fill="#c2361f" />
      </svg>
      <span className="leading-none">
        <span className="block text-xl font-bold" style={{ fontFamily: "var(--f-un)" }}>দাওয়াতনামা</span>
        <span className="block text-[10px] tracking-[0.35em] text-ink-soft uppercase" style={{ fontFamily: "var(--f-fraunces)" }}>
          Daawatnama
        </span>
      </span>
    </span>
  );
}
