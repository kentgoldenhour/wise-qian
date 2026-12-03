import { useMemo, useState } from 'react';
import { Pencil, Plus } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { CategoryIcon } from '@/components/shared/CategoryIcon';
import { SavingsGoalsPreview } from '@/features/goals/SavingsGoalsPreview';
import { calculateBudgetProgress } from '@/services/finance-engine';
import { formatCurrency } from '@/lib/format';
import type {
  Budget,
  Category,
  CurrencyCode,
  SavingsGoal,
  Transaction,
} from '@/types/finance';

interface BudgetsScreenProps {
  budgets: Budget[];
  transactions: Transaction[];
  categories: Category[];
  goals: SavingsGoal[];
  currentMonth: string;
  currency: CurrencyCode;
  onUpsertBudget: (categoryId: string, limit: number, month: string) => void;
}

export function BudgetsScreen({
  budgets,
  transactions,
  categories,
  goals,
  currentMonth,
  currency,
  onUpsertBudget,
}: BudgetsScreenProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [limitInput, setLimitInput] = useState('');
  const [error, setError] = useState('');

  const expenseCategories = useMemo(
    () => categories.filter((c) => c.type === 'expense'),
    [categories]
  );

  const budgetItems = useMemo(
    () =>
      calculateBudgetProgress(budgets, transactions, categories, currentMonth),
    [budgets, transactions, categories, currentMonth]
  );

  const overview = useMemo(() => {
    const totalLimit = budgetItems.reduce((s, b) => s + b.budget.limit, 0);
    const totalSpent = budgetItems.reduce((s, b) => s + b.spent, 0);
    const remaining = totalLimit - totalSpent;
    const utilizationPct =
      totalLimit > 0 ? Math.round((totalSpent / totalLimit) * 100) : 0;
    return { totalLimit, totalSpent, remaining, utilizationPct };
  }, [budgetItems]);

  const openBudgetEditor = (categoryId?: string, existingLimit?: number) => {
    const fallbackCat = categoryId ?? expenseCategories[0]?.id ?? '';
    setSelectedCategoryId(fallbackCat);
    setLimitInput(existingLimit ? String(existingLimit) : '');
    setError('');
    setDialogOpen(true);
  };

  const handleSaveBudget = (e: React.FormEvent) => {
    e.preventDefault();
    const numericLimit = Number(limitInput.replace(/[^\d]/g, ''));
    if (!numericLimit || numericLimit <= 0) {
      setError('Enter a valid monthly budget limit greater than 0.');
      return;
    }
    if (!selectedCategoryId) {
      setError('Please select a category.');
      return;
    }
    onUpsertBudget(selectedCategoryId, numericLimit, currentMonth);
    setDialogOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between gap-2">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-navy-subtle">
            Monthly Plan · Dec 2026
          </p>
          <h2 className="mt-0.5 text-xl font-bold tracking-tight text-navy sm:text-2xl">
            Budgets & Goals
          </h2>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => openBudgetEditor()}
        >
          <Plus className="h-3.5 w-3.5" />
          Set Budget
        </Button>
      </div>

      {/* Monthly Budget Overview */}
      <Card className="p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-xs font-medium text-navy-subtle">
              Monthly Budget Overview
            </p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-navy">
              {formatCurrency(overview.remaining, currency)}{' '}
              <span className="text-xs font-medium text-navy-subtle">
                remaining
              </span>
            </p>
          </div>
          <Badge
            variant={
              overview.utilizationPct >= 90
                ? 'expense'
                : overview.utilizationPct >= 75
                  ? 'warning'
                  : 'positive'
            }
          >
            {overview.utilizationPct}% used
          </Badge>
        </div>

        <Progress
          value={overview.utilizationPct}
          tone={
            overview.utilizationPct >= 90
              ? 'expense'
              : overview.utilizationPct >= 75
                ? 'amber'
                : 'emerald'
          }
          className="mt-4 h-2.5"
        />

        <div className="mt-3 flex items-center justify-between text-xs tabular-nums text-navy-muted">
          <span>Spent: {formatCurrency(overview.totalSpent, currency)}</span>
          <span>Total Limit: {formatCurrency(overview.totalLimit, currency)}</span>
        </div>
      </Card>

      {/* Category Budget Cards */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-navy">Category Budgets</h3>
          <span className="text-xs text-navy-subtle">
            Tap edit to adjust limit
          </span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {budgetItems.map((item) => {
            const tone =
              item.status === 'over'
                ? 'expense'
                : item.status === 'warning'
                  ? 'amber'
                  : 'emerald';

            return (
              <Card key={item.budget.id} className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <CategoryIcon
                      icon={item.category.icon}
                      color={item.category.color}
                      size="sm"
                    />
                    <div>
                      <p className="text-sm font-semibold text-navy">
                        {item.category.name}
                      </p>
                      <p className="text-xs tabular-nums text-navy-subtle">
                        {formatCurrency(item.spent, currency)} of{' '}
                        {formatCurrency(item.budget.limit, currency)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Badge
                      variant={
                        item.status === 'over'
                          ? 'expense'
                          : item.status === 'warning'
                            ? 'warning'
                            : 'neutral'
                      }
                    >
                      {item.utilizationPct}%
                    </Badge>
                    <button
                      type="button"
                      onClick={() =>
                        openBudgetEditor(item.category.id, item.budget.limit)
                      }
                      aria-label={`Edit ${item.category.name} budget`}
                      className="rounded-lg p-1.5 text-navy-subtle transition-colors hover:bg-subtle hover:text-navy"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <Progress
                  value={item.utilizationPct}
                  tone={tone}
                  className="mt-3.5"
                />

                <p className="mt-2 text-xs tabular-nums text-navy-muted">
                  {item.remaining >= 0
                    ? `${formatCurrency(item.remaining, currency)} left this month`
                    : `${formatCurrency(Math.abs(item.remaining), currency)} over budget`}
                </p>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Savings Goals Preview */}
      <SavingsGoalsPreview goals={goals} currency={currency} />

      {/* Set / Edit Budget Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title="Set Monthly Budget"
        description="Saved locally to IndexedDB on your device."
      >
        <form onSubmit={handleSaveBudget} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-navy-muted">
              Expense Category
            </label>
            <select
              value={selectedCategoryId}
              onChange={(e) => setSelectedCategoryId(e.target.value)}
              className="w-full rounded-xl border border-border bg-canvas px-3 py-2.5 text-sm text-navy outline-none focus:border-navy"
            >
              {expenseCategories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-navy-muted">
              Monthly Limit ({currency} integer)
            </label>
            <input
              type="number"
              inputMode="numeric"
              min={1}
              step={1}
              placeholder="e.g. 2500000"
              value={limitInput}
              onChange={(e) => setLimitInput(e.target.value)}
              className="w-full rounded-xl border border-border bg-canvas px-3.5 py-2.5 text-sm font-semibold tabular-nums text-navy outline-none focus:border-navy"
            />
          </div>

          {error && (
            <p className="rounded-lg bg-expense-soft px-3 py-2 text-xs text-expense">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save Budget
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
