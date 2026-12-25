export function BrandMark({ dark = false }: { dark?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <svg
        width="30"
        height="30"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="36" height="36" rx="4" fill={dark ? '#F5B820' : '#101820'} />
        <path
          d="M7.5 11L11.8 25L18 14L24.2 25L28.5 11"
          stroke={dark ? '#101820' : '#F5B820'}
          strokeWidth="3"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
      </svg>
      <span
        className={`font-display text-xl font-bold tracking-[0.06em] uppercase leading-none ${
          dark ? 'text-white' : 'text-[#101820]'
        }`}
      >
        WGM Safety Supplies
      </span>
    </span>
  );
}
