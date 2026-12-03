import {
  Briefcase,
  Car,
  Film,
  HeartPulse,
  Package,
  ShoppingBag,
  Sparkles,
  Tag,
  Utensils,
  Zap,
  type LucideIcon,
} from 'lucide-react';

const ICON_MAP: Record<string, LucideIcon> = {
  Utensils,
  ShoppingBag,
  Car,
  Zap,
  Package,
  HeartPulse,
  Film,
  Briefcase,
  Sparkles,
  Tag,
};

interface CategoryIconProps {
  icon: string;
  color: string;
  size?: 'sm' | 'md';
}

export function CategoryIcon({
  icon,
  color,
  size = 'md',
}: CategoryIconProps) {
  const Icon = ICON_MAP[icon] ?? Tag;
  const boxSize = size === 'sm' ? 'h-8 w-8 rounded-lg' : 'h-10 w-10 rounded-xl';
  const iconSize = size === 'sm' ? 'h-4 w-4' : 'h-4.5 w-4.5';

  return (
    <div
      className={`flex shrink-0 items-center justify-center ${boxSize}`}
      style={{
        backgroundColor: `${color}14`,
        color,
      }}
    >
      <Icon className={iconSize} />
    </div>
  );
}
