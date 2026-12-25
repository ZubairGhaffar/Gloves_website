import {
  Briefcase,
  Droplets,
  Flame,
  Globe,
  HardHat,
  Layers,
  Leaf,
  Package,
  Shield,
  ShoppingBag,
  Snowflake,
  Truck,
  Wallet,
  Wrench,
  Zap,
} from 'lucide-react';
import type { CategoryIconKey } from '../../lib/types';

interface CategoryIconMarkProps {
  iconUrl?: string;
  iconKey?: CategoryIconKey;
  accentColor: string;
  isDarkStage: boolean;
  className?: string;
}

const ICON_MAP = {
  wrench: Wrench,
  flame: Flame,
  truck: Truck,
  'hard-hat': HardHat,
  leaf: Leaf,
  zap: Zap,
  droplets: Droplets,
  snowflake: Snowflake,
  shield: Shield,
  layers: Layers,
  wallet: Wallet,
  briefcase: Briefcase,
  package: Package,
  globe: Globe,
  'shopping-bag': ShoppingBag,
} as const;

/**
 * Renders either an admin-uploaded category icon image or a crisp built-in
 * industrial icon matched to the geometric stage polarity.
 */
export function CategoryIconMark({
  iconUrl,
  iconKey = 'shield',
  accentColor,
  isDarkStage,
  className = '',
}: CategoryIconMarkProps) {
  const Icon = ICON_MAP[iconKey] || Shield;

  return (
    <span
      className={`inline-flex items-center justify-center w-9 h-9 shrink-0 transition-transform duration-300 group-hover:-translate-y-0.5 ${className}`}
      style={{
        backgroundColor: isDarkStage ? 'rgba(255,255,255,0.06)' : 'rgba(16,24,32,0.06)',
        border: `1px solid ${isDarkStage ? 'rgba(255,255,255,0.14)' : 'rgba(16,24,32,0.14)'}`,
      }}
      aria-hidden="true"
    >
      {iconUrl ? (
        <img
          src={iconUrl}
          alt=""
          referrerPolicy="no-referrer"
          className="w-5 h-5 object-contain"
        />
      ) : (
        <Icon className="w-4 h-4" style={{ color: accentColor }} strokeWidth={2} />
      )}
    </span>
  );
}
