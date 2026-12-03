import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { CategorySpendingItem } from '@/services/finance-engine';
import { formatCurrency } from '@/lib/format';
import type { CurrencyCode } from '@/types/finance';

interface CategorySpendingChartProps {
  items: CategorySpendingItem[];
  currency: CurrencyCode;
}

export function CategorySpendingChart({
  items,
  currency,
}: CategorySpendingChartProps) {
  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Spending by Category</CardTitle>
          <p className="mt-0.5 text-xs text-navy-subtle">
            Current month distribution
          </p>
        </div>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <p className="py-6 text-center text-xs text-navy-subtle">
            No expenses recorded this month yet.
          </p>
        ) : (
          <div className="space-y-3.5">
            {items.slice(0, 5).map((item) => (
              <div key={item.categoryId} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="font-medium text-navy">{item.name}</span>
                  </div>
                  <div className="flex items-center gap-2 tabular-nums">
                    <span className="font-semibold text-navy">
                      {formatCurrency(item.amount, currency)}
                    </span>
                    <span className="w-8 text-right text-navy-subtle">
                      {item.percentage}%
                    </span>
                  </div>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-subtle">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${item.percentage}%`,
                      backgroundColor: item.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
