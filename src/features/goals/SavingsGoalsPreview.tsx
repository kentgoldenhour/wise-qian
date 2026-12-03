import { Target } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { formatCurrency, formatFullDate } from '@/lib/format';
import type { CurrencyCode, SavingsGoal } from '@/types/finance';

interface SavingsGoalsPreviewProps {
  goals: SavingsGoal[];
  currency: CurrencyCode;
}

export function SavingsGoalsPreview({
  goals,
  currency,
}: SavingsGoalsPreviewProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Target className="h-4 w-4 text-emerald" />
          <CardTitle>Savings Goals Preview</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {goals.map((goal) => {
          const pct =
            goal.targetAmount > 0
              ? Math.round((goal.currentAmount / goal.targetAmount) * 100)
              : 0;
          return (
            <div
              key={goal.id}
              className="space-y-2 rounded-xl border border-border bg-canvas p-3.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-navy">{goal.name}</p>
                  <p className="text-[11px] text-navy-subtle">
                    Target by {formatFullDate(goal.targetDate)}
                  </p>
                </div>
                <span className="text-xs font-bold tabular-nums text-emerald">
                  {pct}%
                </span>
              </div>
              <Progress value={pct} tone="emerald" />
              <div className="flex items-center justify-between text-xs tabular-nums text-navy-muted">
                <span>{formatCurrency(goal.currentAmount, currency)} saved</span>
                <span>Goal {formatCurrency(goal.targetAmount, currency)}</span>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
