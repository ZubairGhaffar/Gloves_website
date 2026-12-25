import type { CategoryStageVariant } from '../../lib/types';

interface GeometricBackgroundProps {
  variant: CategoryStageVariant;
  accentColor: string;
  showGuideBorder?: boolean;
}

/**
 * Layer 1 of the product category composition:
 * A compact, sculpted architectural plinth anchored bottom-left so foreground
 * export goods (gloves, wallets, bags, PPE, accessories) float dramatically
 * OUTSIDE the top and right edges of the shape without ever being clipped.
 *
 * Uses a drop-shadow wrapper outside the clip-path so elevation shadows wrap
 * cleanly along the exact angled contour of each custom shape.
 */
export function GeometricBackground({
  variant,
  accentColor,
  showGuideBorder = false,
}: GeometricBackgroundProps) {
  const guideClass = showGuideBorder
    ? 'outline outline-1 outline-dashed outline-[#F5B820]/80 outline-offset-2'
    : '';

  // Compact inset footprint: leaves generous open studio space above and right
  // of the shaped background so products feel physically staged on a plinth.
  const stageBounds = `absolute left-0 right-[12%] sm:right-[14%] bottom-0 top-[21%] sm:top-[23%] ${guideClass}`;

  if (variant === 'architectural-light') {
    return (
      <div
        aria-hidden="true"
        className={`${stageBounds} transition-[filter,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] [filter:drop-shadow(0_16px_26px_rgba(16,24,32,0.14))] group-hover:[filter:drop-shadow(0_22px_34px_rgba(16,24,32,0.22))]`}
      >
        {/* Subtle offset accent backplate peeking at the top-right bevel */}
        <div
          className="absolute -right-[5px] -top-[5px] w-[42%] h-[36%] opacity-85 transition-transform duration-500 group-hover:translate-x-1 group-hover:-translate-y-1"
          style={{
            backgroundColor: accentColor,
            clipPath: 'polygon(18% 0, 100% 0, 100% 82%, 0 100%)',
          }}
        />
        {/* Sculpted alabaster monolith */}
        <div
          className="absolute inset-0 overflow-hidden bg-[#EFECE6] industrial-concrete-light"
          style={{ clipPath: 'polygon(5% 0%, 100% 0%, 94% 89%, 83% 100%, 0 100%, 0 14%)' }}
        >
          <div className="absolute inset-0 industrial-surface-light opacity-65" />
          {/* Warm stone diagonal backing plane */}
          <div
            className="absolute right-0 top-0 w-[68%] h-[82%] bg-[#DFDCD2] transition-transform duration-700 ease-out group-hover:translate-x-1.5 group-hover:-translate-y-1"
            style={{ clipPath: 'polygon(26% 0, 100% 0, 100% 100%, 0 76%)' }}
          />
          <div
            className="absolute top-0 left-0 right-0 h-[3px]"
            style={{ backgroundColor: accentColor }}
          />
          <div
            className="absolute right-6 bottom-0 w-16 h-10 opacity-22"
            style={{
              backgroundColor: accentColor,
              clipPath: 'polygon(100% 0, 100% 100%, 0 100%)',
            }}
          />
        </div>
      </div>
    );
  }

  if (variant === 'frame-grid') {
    return (
      <div
        aria-hidden="true"
        className={`${stageBounds} transition-[filter,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] [filter:drop-shadow(0_16px_26px_rgba(16,24,32,0.14))] group-hover:[filter:drop-shadow(0_22px_34px_rgba(16,24,32,0.22))]`}
      >
        {/* Crisp offset slate corner key */}
        <div
          className="absolute -left-[4px] top-[14%] bottom-0 w-[10px] opacity-85 transition-transform duration-500 group-hover:-translate-x-0.5"
          style={{
            backgroundColor: accentColor,
            clipPath: 'polygon(0 6%, 100% 0, 100% 100%, 0 94%)',
          }}
        />
        {/* Tapered studio drafting tab */}
        <div
          className="absolute inset-0 overflow-hidden bg-[#E7EAEE] industrial-concrete-light"
          style={{ clipPath: 'polygon(0 0%, 86% 0%, 100% 19%, 94% 100%, 0 100%)' }}
        >
          <div className="absolute inset-0 industrial-surface-light opacity-85" />
          {/* Soft recessed graphite geometry plane */}
          <div
            className="absolute right-0 top-4 w-[50%] h-[62%] bg-[#17212B]/[0.06] transition-transform duration-700 ease-out group-hover:translate-x-1 group-hover:-translate-y-1"
            style={{ clipPath: 'polygon(18% 0, 100% 0, 100% 88%, 0 100%)' }}
          />
          {/* Top metallic trim */}
          <div
            className="absolute left-0 top-0 h-[3px] w-[54%] transition-all duration-500 group-hover:w-[74%]"
            style={{ backgroundColor: accentColor }}
          />
          {/* Subtle crop mark bracket */}
          <span className="absolute right-8 bottom-4 w-7 h-7 border-r-2 border-b-2 border-[#101820]/22" />
        </div>
      </div>
    );
  }

  if (variant === 'split-angle') {
    return (
      <div
        aria-hidden="true"
        className={`${stageBounds} transition-[filter,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] [filter:drop-shadow(0_18px_28px_rgba(16,24,32,0.34))] group-hover:[filter:drop-shadow(0_24px_38px_rgba(16,24,32,0.46))]`}
      >
        {/* Offset accent edge peek */}
        <div
          className="absolute left-0 -bottom-[4px] h-[6px] w-[62%] transition-all duration-500 group-hover:w-[76%]"
          style={{
            backgroundColor: accentColor,
            clipPath: 'polygon(0 0, 100% 0, 96% 100%, 0 100%)',
          }}
        />
        {/* Swept faceted trapezoid */}
        <div
          className="absolute inset-0 overflow-hidden bg-[#18212A] industrial-concrete-dark"
          style={{ clipPath: 'polygon(0 0%, 84% 7%, 100% 100%, 0 95%)' }}
        >
          {/* Dual-tone brushed steel facet */}
          <div
            className="absolute inset-0 bg-[#23303E] transition-transform duration-700 ease-out group-hover:translate-x-2"
            style={{ clipPath: 'polygon(40% 0, 100% 0, 100% 100%, 10% 100%)' }}
          />
          <div className="absolute inset-0 industrial-grid opacity-30" />
          {/* Subtle diagonal drafting hairlines */}
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none opacity-38"
            viewBox="0 0 380 260"
            preserveAspectRatio="none"
          >
            <line x1="205" y1="0" x2="112" y2="260" stroke={accentColor} strokeWidth="2" />
            <line x1="262" y1="0" x2="169" y2="260" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
          </svg>
        </div>
      </div>
    );
  }

  if (variant === 'industrial-slate') {
    return (
      <div
        aria-hidden="true"
        className={`${stageBounds} transition-[filter,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] [filter:drop-shadow(0_18px_28px_rgba(16,24,32,0.34))] group-hover:[filter:drop-shadow(0_24px_38px_rgba(16,24,32,0.46))]`}
      >
        {/* Subtle back chamfer trim */}
        <div
          className="absolute -right-[4px] bottom-[12%] top-[24%] w-[10px] opacity-80 transition-transform duration-500 group-hover:translate-x-0.5"
          style={{
            backgroundColor: accentColor,
            clipPath: 'polygon(0 0, 100% 10%, 100% 90%, 0 100%)',
          }}
        />
        {/* Notched steel-slate shield slab */}
        <div
          className="absolute inset-0 overflow-hidden bg-[#132234] industrial-concrete-dark"
          style={{ clipPath: 'polygon(0 0%, 86% 0%, 100% 19%, 100% 100%, 9% 100%, 0 88%)' }}
        >
          <div
            className="absolute right-0 top-0 bottom-0 w-[62%] bg-[#1B334D] transition-transform duration-700 ease-out group-hover:translate-x-1.5"
            style={{ clipPath: 'polygon(30% 0, 100% 0, 100% 100%, 0 100%)' }}
          />
          <div className="absolute inset-0 industrial-grid opacity-35" />
          <div
            className="absolute left-0 top-0 h-[3px] w-[46%] transition-all duration-500 group-hover:w-[72%]"
            style={{ backgroundColor: accentColor }}
          />
        </div>
      </div>
    );
  }

  if (variant === 'chevron-graphite') {
    return (
      <div
        aria-hidden="true"
        className={`${stageBounds} transition-[filter,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] [filter:drop-shadow(0_18px_28px_rgba(16,24,32,0.36))] group-hover:[filter:drop-shadow(0_24px_38px_rgba(16,24,32,0.48))]`}
      >
        {/* Dynamic pointed export chevron silhouette */}
        <div
          className="absolute inset-0 overflow-hidden bg-[#14191F] industrial-concrete-dark"
          style={{ clipPath: 'polygon(0 7%, 85% 0%, 100% 48%, 85% 100%, 0 94%)' }}
        >
          {/* Recessed inner chevron wedge */}
          <div
            className="absolute inset-0 bg-[#222933] transition-transform duration-700 ease-out group-hover:translate-x-2"
            style={{ clipPath: 'polygon(50% 0, 100% 0, 100% 100%, 50% 100%, 26% 50%)' }}
          />
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none opacity-45"
            viewBox="0 0 380 260"
            preserveAspectRatio="none"
          >
            <polyline
              points="182,0 92,130 182,260"
              fill="none"
              stroke="rgba(255,255,255,0.14)"
              strokeWidth="1.5"
            />
          </svg>
          {/* Bold accent edge stripe along bottom slope */}
          <div
            className="absolute left-0 right-0 bottom-0 h-[3px]"
            style={{ backgroundColor: accentColor }}
          />
          <div
            className="absolute right-[11%] top-0 h-14 w-16 opacity-88"
            style={{
              backgroundColor: accentColor,
              clipPath: 'polygon(56% 0, 100% 0, 100% 46%, 32% 46%)',
            }}
          />
        </div>
      </div>
    );
  }

  // Default: 'diagonal-charcoal' — Slanted Crest Trapezoid
  return (
    <div
      aria-hidden="true"
      className={`${stageBounds} transition-[filter,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] [filter:drop-shadow(0_18px_28px_rgba(16,24,32,0.34))] group-hover:[filter:drop-shadow(0_24px_38px_rgba(16,24,32,0.46))]`}
    >
      {/* Subtle slanted accent rim along the crest */}
      <div
        className="absolute -top-[4px] left-[2%] right-[12%] h-[10px] opacity-90 transition-transform duration-500 group-hover:-translate-y-0.5"
        style={{
          backgroundColor: accentColor,
          clipPath: 'polygon(0 45%, 100% 0, 98% 100%, 0 100%)',
        }}
      />
      {/* Compact slanted charcoal plaque */}
      <div
        className="absolute inset-0 overflow-hidden bg-[#121B24] industrial-concrete-dark"
        style={{ clipPath: 'polygon(0 9%, 90% 0%, 100% 80%, 88% 100%, 0 100%)' }}
      >
        <div
          className="absolute inset-0 bg-[#1B2836] transition-transform duration-700 ease-out group-hover:translate-x-1.5 group-hover:-translate-y-1"
          style={{ clipPath: 'polygon(40% 0, 100% 0, 100% 76%, 16% 100%)' }}
        />
        <div className="absolute inset-0 industrial-grid opacity-30" />
        <div
          className="absolute right-0 bottom-0 w-14 h-14 opacity-75 transition-transform duration-500 group-hover:scale-110"
          style={{
            backgroundColor: accentColor,
            clipPath: 'polygon(100% 38%, 100% 100%, 38% 100%)',
          }}
        />
      </div>
    </div>
  );
}
