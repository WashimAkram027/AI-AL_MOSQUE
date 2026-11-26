/** Lucide has no mosque glyph; this matches Lucide's 24px / 2px-stroke style. */
export function MosqueIcon({ size = 18, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M2 21h20M6 21v-6a6 6 0 0 1 12 0v6M12 9V6.6M10 21v-3a2 2 0 0 1 4 0v3M3.5 21V11M20.5 21V11M2.5 11h2M19.5 11h2" />
      <circle cx="12" cy="5.2" r="1.3" />
    </svg>
  );
}
