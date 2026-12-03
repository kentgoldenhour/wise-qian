import type { ReactNode } from 'react';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface SummaryCardProps {
  label: string;
  value: string;
  sublabel?: string;
  icon?: ReactNode;
  tone?: 'default' | 'positive' | 'expense';
  className?: string;
}

export function SummaryCard({
  label,
  value,
  sublabel,
  icon,
  tone = 'default',
  className,
}: SummaryCardProps) {
  const valueTone =
    tone === 'positive'
      ? 'text-emerald'
      : tone === 'expense'
        ? 'text-expense'
        : 'text-navy';

  return (
    <Card className={cn('p-4', className)}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-navy-subtle">{label}</span>
        {icon && <span className="text-navy-subtle">{icon}</span>}
      </div>
      <div
        className={cn(
          'mt-1.5 text-lg font-bold tracking-tight tabular-nums sm:text-xl',
          valueTone
        )}
      >
        {value}
      </div>
      {sublabel && (
        <p className="mt-0.5 text-[11px] text-navy-subtle">{sublabel}</p>
      )}
    </Card>
  );
}
