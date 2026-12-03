import type {
  Account,
  Budget,
  Category,
  Transaction,
} from '@/types/finance';
import { getMonthKey } from '@/lib/format';

export interface MonthlySummary {
  income: number;
  expense: number;
  netSavings: number;
  savingsRate: number;
}

export interface CashflowPoint {
  month: string;
  label: string;
  income: number;
  expense: number;
  net: number;
}

export interface CategorySpendingItem {
  categoryId: string;
  name: string;
  color: string;
  amount: number;
  percentage: number;
}

export interface BudgetStatusItem {
  budget: Budget;
  category: Category;
  spent: number;
  remaining: number;
  utilizationPct: number;
  status: 'safe' | 'warning' | 'over';
}

export function calculateTotalBalance(accounts: Account[]): number {
  return accounts.reduce((sum, acc) => sum + acc.balance, 0);
}

export function calculateMonthlySummary(
  transactions: Transaction[],
  month: string
): MonthlySummary {
  let income = 0;
  let expense = 0;

  for (const tx of transactions) {
    if (getMonthKey(tx.date) !== month) continue;
    if (tx.type === 'income') {
      income += tx.amount;
    } else {
      expense += tx.amount;
    }
  }

  const netSavings = income - expense;
  const savingsRate = income > 0 ? Math.round((netSavings / income) * 100) : 0;

  return { income, expense, netSavings, savingsRate };
}

export function calculateMonthlyCashflow(
  transactions: Transaction[],
  months: string[]
): CashflowPoint[] {
  const monthNames: Record<string, string> = {
    '01': 'Jan',
    '02': 'Feb',
    '03': 'Mar',
    '04': 'Apr',
    '05': 'May',
    '06': 'Jun',
    '07': 'Jul',
    '08': 'Aug',
    '09': 'Sep',
    '10': 'Oct',
    '11': 'Nov',
    '12': 'Dec',
  };

  return months.map((m) => {
    const summary = calculateMonthlySummary(transactions, m);
    const [, mm] = m.split('-');
    return {
      month: m,
      label: monthNames[mm] ?? m,
      income: summary.income,
      expense: summary.expense,
      net: summary.netSavings,
    };
  });
}

export function calculateSpendingByCategory(
  transactions: Transaction[],
  categories: Category[],
  month: string
): CategorySpendingItem[] {
  const categoryMap = new Map(categories.map((c) => [c.id, c]));
  const totals = new Map<string, number>();
  let grandTotal = 0;

  for (const tx of transactions) {
    if (tx.type !== 'expense' || getMonthKey(tx.date) !== month) continue;
    totals.set(tx.categoryId, (totals.get(tx.categoryId) ?? 0) + tx.amount);
    grandTotal += tx.amount;
  }

  const items: CategorySpendingItem[] = [];
  for (const [categoryId, amount] of totals.entries()) {
    const cat = categoryMap.get(categoryId);
    items.push({
      categoryId,
      name: cat?.name ?? 'Other',
      color: cat?.color ?? '#64748B',
      amount,
      percentage: grandTotal > 0 ? Math.round((amount / grandTotal) * 100) : 0,
    });
  }

  return items.sort((a, b) => b.amount - a.amount);
}

export function calculateBudgetProgress(
  budgets: Budget[],
  transactions: Transaction[],
  categories: Category[],
  month: string
): BudgetStatusItem[] {
  const categoryMap = new Map(categories.map((c) => [c.id, c]));
  const spentByCategory = new Map<string, number>();

  for (const tx of transactions) {
    if (tx.type !== 'expense' || getMonthKey(tx.date) !== month) continue;
    spentByCategory.set(
      tx.categoryId,
      (spentByCategory.get(tx.categoryId) ?? 0) + tx.amount
    );
  }

  return budgets
    .filter((b) => b.month === month)
    .map((budget) => {
      const category = categoryMap.get(budget.categoryId) ?? {
        id: budget.categoryId,
        name: 'Uncategorized',
        type: 'expense' as const,
        icon: 'Tag',
        color: '#64748B',
      };
      const spent = spentByCategory.get(budget.categoryId) ?? 0;
      const remaining = budget.limit - spent;
      const utilizationPct =
        budget.limit > 0 ? Math.round((spent / budget.limit) * 100) : 0;

      let status: 'safe' | 'warning' | 'over' = 'safe';
      if (utilizationPct >= 100) status = 'over';
      else if (utilizationPct >= 75) status = 'warning';

      return {
        budget,
        category,
        spent,
        remaining,
        utilizationPct,
        status,
      };
    })
    .sort((a, b) => b.utilizationPct - a.utilizationPct);
}
