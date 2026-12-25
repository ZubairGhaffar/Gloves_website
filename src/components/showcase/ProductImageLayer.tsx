import { useState } from 'react';
import { computeProductLayerStyle, type ResolvedShowcaseConfig } from '../../lib/categoryShowcase';

interface ProductImageLayerProps {
  name: string;
  config: ResolvedShowcaseConfig;
  /** Disable hover lift inside compact static previews if desired */
  interactive?: boolean;
}

/**
 * Clean transparent monochrome technical glove silhouette rendered only when
 * a category does not yet have an uploaded transparent PNG/WebP cutout.
 */
function TechnicalGloveSilhouette({ accentColor, isDarkStage }: { accentColor: string; isDarkStage: boolean }) {
  const stroke = isDarkStage ? 'rgba(255,255,255,0.46)' : 'rgba(16,24,32,0.38)';
  const fill = isDarkStage ? 'rgba(18,27,36,0.92)' : 'rgba(241,243,245,0.94)';

  return (
    <svg
      viewBox="0 0 220 260"
      className="w-[74%] h-[74%] max-w-[210px] max-h-[230px]"
      fill="none"
      aria-hidden="true"
    >
      {/* Gauntlet / cuff */}
      <path
        d="M72 232 L68 184 L152 184 L148 232 C148 239 72 239 72 232 Z"
        fill={fill}
        stroke={stroke}
        strokeWidth="2.2"
      />
      {/* Palm & fingers */}
      <path
        d="M68 184 L54 148 C46 130 34 126 26 112 C21 103 29 94 38 100 L66 122 L66 56 C66 44 82 44 82 56 L82 104 L88 34 C88 21 106 21 106 34 L106 100 L114 38 C114 25 132 25 132 38 L132 106 L142 60 C142 48 158 50 158 62 L152 184 Z"
        fill={fill}
        stroke={stroke}
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* Accent stitching & knuckle guard lines */}
      <line x1="70" y1="184" x2="150" y2="184" stroke={accentColor} strokeWidth="3" />
      <rect x="74" y="132" width="70" height="14" rx="2" stroke={accentColor} strokeWidth="1.8" strokeDasharray="5 3" />
      <line x1="78" y1="210" x2="142" y2="210" stroke={stroke} strokeWidth="1.4" strokeDasharray="4 4" />
    </svg>
  );
}

/**
 * Neutral isometric studio parcel emblem rendered for non-glove categories
 * (e.g., leather wallets, bags, accessories, apparel) that do not yet have
 * an uploaded transparent PNG/WebP product cutout.
 */
function NeutralProductEmblem({ accentColor, isDarkStage }: { accentColor: string; isDarkStage: boolean }) {
  const stroke = isDarkStage ? 'rgba(255,255,255,0.48)' : 'rgba(16,24,32,0.38)';
  const topFill = isDarkStage ? 'rgba(28,39,51,0.95)' : 'rgba(247,248,250,0.96)';
  const sideFill = isDarkStage ? 'rgba(18,26,34,0.95)' : 'rgba(232,236,240,0.96)';

  return (
    <svg
      viewBox="0 0 220 220"
      className="w-[70%] h-[70%] max-w-[190px] max-h-[190px]"
      fill="none"
      aria-hidden="true"
    >
      {/* Top face */}
      <polygon points="110,24 190,68 110,112 30,68" fill={topFill} stroke={stroke} strokeWidth="2.2" strokeLinejoin="round" />
      {/* Left face */}
      <polygon points="30,68 110,112 110,196 30,152" fill={sideFill} stroke={stroke} strokeWidth="2.2" strokeLinejoin="round" />
      {/* Right face */}
      <polygon points="190,68 110,112 110,196 190,152" fill={topFill} stroke={stroke} strokeWidth="2.2" strokeLinejoin="round" />
      {/* Accent export ribbon seam */}
      <line x1="70" y1="46" x2="150" y2="90" stroke={accentColor} strokeWidth="3" />
      <line x1="150" y1="90" x2="150" y2="174" stroke={accentColor} strokeWidth="3" strokeDasharray="6 4" />
    </svg>
  );
}

/**
 * Layer 2 of the product category composition:
 * Independently positioned, unclipped foreground product image layer that
 * physically extends outside its sculpted geometric background plaque.
 */
export function ProductImageLayer({
  name,
  config,
  interactive = true,
}: ProductImageLayerProps) {
  const [failed, setFailed] = useState(false);
  const { topOffsetPx, transform, hoverLiftPx } = computeProductLayerStyle(config);

  const hasValidCutout = Boolean(config.productImage) && !failed;
  const isGloveCategory = /glove/i.test(name);
  const shadow = config.isDarkStage
    ? 'drop-shadow(0 26px 24px rgba(0, 0, 0, 0.5)) drop-shadow(0 6px 10px rgba(0, 0, 0, 0.28))'
    : 'drop-shadow(0 22px 20px rgba(16, 24, 32, 0.24)) drop-shadow(0 4px 8px rgba(16, 24, 32, 0.12))';

  return (
    <div
      className="pointer-events-none absolute right-0 sm:-right-1 z-20 w-[58%] sm:w-[60%] aspect-square flex items-center justify-center overflow-visible"
      style={{
        top: `${topOffsetPx}px`,
      }}
    >
      <div
        className={`w-full h-full flex items-center justify-center will-change-transform ${
          interactive ? 'transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-2.5 group-hover:scale-[1.045]' : ''
        }`}
        style={
          interactive
            ? ({ ['--float-lift' as string]: `-${hoverLiftPx}px` } as React.CSSProperties)
            : undefined
        }
      >
        <div
          className="w-full h-full flex items-center justify-center"
          style={{
            transform,
            transformOrigin: 'center center',
            filter: shadow,
          }}
        >
          {hasValidCutout ? (
            <img
              src={config.productImage}
              alt={`${name} product cutout`}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setFailed(true)}
              className="w-full h-full object-contain select-none"
              draggable={false}
            />
          ) : isGloveCategory ? (
            <TechnicalGloveSilhouette
              accentColor={config.accentColor}
              isDarkStage={config.isDarkStage}
            />
          ) : (
            <NeutralProductEmblem
              accentColor={config.accentColor}
              isDarkStage={config.isDarkStage}
            />
          )}
        </div>
      </div>
    </div>
  );
}
