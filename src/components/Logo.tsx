export function LogoMark({ size = 28, light = false }: { size?: number; light?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill={light ? "#C8F04A" : "#0A0A0A"} />
      <path d="M9 16.5l4.5 4.5L23 11" fill="none" stroke={light ? "#0A0A0A" : "#C8F04A"} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark light={light} />
      <span className={`text-[17px] font-extrabold tracking-[0.18em] ${light ? 'text-white' : 'text-ink'}`}>ADVERE</span>
    </span>
  );
}
