import { cn } from '@/lib/utils';

interface ProgressProps {
  value: number;
  tone?: 'emerald' | 'amber' | 'expense' | 'navy';
  className?: string;
}

const TONE_MAP = {
  emerald: 'bg-emerald',
  amber: 'bg-amber',
  expense: 'bg-expense',
  navy: 'bg-navy',
};

export function Progress({
  value,
  tone = 'emerald',
  className,
}: ProgressProps) {
  const clamped = Math.min(100, Math.max(0, value));
  return (
    <div
      className={cn(
        'h-2 w-full overflow-hidden rounded-full bg-subtle',
        className
      )}
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={cn(
          'h-full rounded-full transition-all duration-300',
          TONE_MAP[tone]
        )}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
