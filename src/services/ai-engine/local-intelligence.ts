import type {
  Account,
  AIInsight,
  Budget,
  Category,
  CurrencyCode,
  Transaction,
} from '@/types/finance';
import { formatCurrency } from '@/lib/format';
import {
  calculateBudgetProgress,
  calculateMonthlySummary,
  calculateSpendingByCategory,
  calculateTotalBalance,
} from '@/services/finance-engine';

export interface FinancialContextSnapshot {
  accounts: Account[];
  categories: Category[];
  transactions: Transaction[];
  budgets: Budget[];
  currentMonth: string;
  currency: CurrencyCode;
  monthlySavingsTarget: number;
}

/**
 * Layer 1: Local Financial Intelligence (100% deterministic, offline, zero cost).
 */
export function generatePrimaryInsight(
  ctx: FinancialContextSnapshot
): AIInsight {
  const summary = calculateMonthlySummary(ctx.transactions, ctx.currentMonth);
  const budgets = calculateBudgetProgress(
    ctx.budgets,
    ctx.transactions,
    ctx.categories,
    ctx.currentMonth
  );
  const spending = calculateSpendingByCategory(
    ctx.transactions,
    ctx.categories,
    ctx.currentMonth
  );

  const overOrWarning = budgets.find(
    (b) => b.status === 'over' || b.status === 'warning'
  );

  if (overOrWarning) {
    return {
      id: 'insight-budget-watch',
      title: `${overOrWarning.category.name} at ${overOrWarning.utilizationPct}%`,
      summary: `You have spent ${formatCurrency(overOrWarning.spent, ctx.currency)} of your ${formatCurrency(overOrWarning.budget.limit, ctx.currency)} monthly limit.`,
      recommendation:
        overOrWarning.status === 'over'
          ? 'Pause discretionary spending in this category or reallocate from an under-used budget.'
          : 'Keep daily spending light here for the rest of the month to stay under budget.',
      severity: 'warning',
      sourceLayer: 'rule-engine',
    };
  }

  if (summary.savingsRate >= 30) {
    const topCategory = spending[0];
    return {
      id: 'insight-healthy-savings',
      title: `Strong ${summary.savingsRate}% savings rate`,
      summary: `Net cashflow this month is ${formatCurrency(summary.netSavings, ctx.currency)}${
        topCategory
          ? `, with ${topCategory.name} as your largest expense (${topCategory.percentage}%).`
          : '.'
      }`,
      recommendation: `You are on track to exceed your ${formatCurrency(ctx.monthlySavingsTarget, ctx.currency)} monthly savings target. Consider moving surplus into your Emergency Fund.`,
      severity: 'positive',
      sourceLayer: 'rule-engine',
    };
  }

  return {
    id: 'insight-cashflow-overview',
    title: 'Monthly Cashflow Summary',
    summary: `Income is ${formatCurrency(summary.income, ctx.currency)} against ${formatCurrency(summary.expense, ctx.currency)} in expenses.`,
    recommendation:
      'Review recurring subscriptions and dining expenses to boost your monthly savings buffer.',
    severity: 'info',
    sourceLayer: 'rule-engine',
  };
}

export function answerQuestionLocally(
  question: string,
  ctx: FinancialContextSnapshot
): string {
  const q = question.toLowerCase();
  const summary = calculateMonthlySummary(ctx.transactions, ctx.currentMonth);
  const spending = calculateSpendingByCategory(
    ctx.transactions,
    ctx.categories,
    ctx.currentMonth
  );
  const budgets = calculateBudgetProgress(
    ctx.budgets,
    ctx.transactions,
    ctx.categories,
    ctx.currentMonth
  );
  const totalBalance = calculateTotalBalance(ctx.accounts);

  if (q.includes('spend') && (q.includes('month') || q.includes('how much'))) {
    const totalBudgetLimit = budgets.reduce((s, b) => s + b.budget.limit, 0);
    return `This month (${ctx.currentMonth}), your total spending is ${formatCurrency(summary.expense, ctx.currency)} out of ${formatCurrency(summary.income, ctx.currency)} in income. Your net cashflow is ${formatCurrency(summary.netSavings, ctx.currency)} (${summary.savingsRate}% savings rate), and your tracked category budgets total ${formatCurrency(totalBudgetLimit, ctx.currency)}.`;
  }

  if (q.includes('biggest') || q.includes('largest') || q.includes('top')) {
    const top = spending[0];
    if (!top) {
      return 'You do not have any recorded expenses for this month yet.';
    }
    const second = spending[1];
    const secondText = second
      ? ` Followed by ${second.name} at ${formatCurrency(second.amount, ctx.currency)} (${second.percentage}%).`
      : '';
    return `Your biggest expense category this month is ${top.name} at ${formatCurrency(top.amount, ctx.currency)}, representing ${top.percentage}% of your monthly spending.${secondText}`;
  }

  if (q.includes('afford') || q.includes('1,000,000') || q.includes('1000000')) {
    const amountMatch = question.replace(/[.,]/g, '').match(/\d+/);
    const targetAmount = amountMatch ? Number(amountMatch[0]) : 1_000_000;
    const liquidAccounts = ctx.accounts.filter((a) => a.type !== 'savings');
    const liquidBalance = liquidAccounts.reduce((s, a) => s + a.balance, 0);
    const remainingSurplus = summary.netSavings - ctx.monthlySavingsTarget;

    if (liquidBalance >= targetAmount && remainingSurplus >= targetAmount) {
      return `Yes, you can comfortably afford ${formatCurrency(targetAmount, ctx.currency)}. Your liquid balance (checking + e-wallet + cash) is ${formatCurrency(liquidBalance, ctx.currency)}, and you still have ${formatCurrency(remainingSurplus, ctx.currency)} above your ${formatCurrency(ctx.monthlySavingsTarget, ctx.currency)} monthly savings target.`;
    }
    if (liquidBalance >= targetAmount) {
      return `You have enough liquid funds (${formatCurrency(liquidBalance, ctx.currency)}) to cover ${formatCurrency(targetAmount, ctx.currency)}, though it would dip into your ${formatCurrency(ctx.monthlySavingsTarget, ctx.currency)} monthly savings target. Consider waiting until next paycheck or splitting the cost.`;
    }
    return `A ${formatCurrency(targetAmount, ctx.currency)} purchase exceeds your current liquid balance of ${formatCurrency(liquidBalance, ctx.currency)} (total net worth including savings is ${formatCurrency(totalBalance, ctx.currency)}). Deferring this purchase is recommended.`;
  }

  if (q.includes('save') || q.includes('saving')) {
    const recommended = Math.max(
      ctx.monthlySavingsTarget,
      Math.round(summary.income * 0.25)
    );
    return `Based on your monthly income of ${formatCurrency(summary.income, ctx.currency)}, saving at least 25% (${formatCurrency(recommended, ctx.currency)}) is a strong benchmark. Right now your net surplus is ${formatCurrency(summary.netSavings, ctx.currency)} (${summary.savingsRate}% of income).`;
  }

  if (q.includes('budget')) {
    const totalLimit = budgets.reduce((s, b) => s + b.budget.limit, 0);
    const totalSpent = budgets.reduce((s, b) => s + b.spent, 0);
    return `Across ${budgets.length} active category budgets, you have spent ${formatCurrency(totalSpent, ctx.currency)} out of ${formatCurrency(totalLimit, ctx.currency)} (${totalLimit > 0 ? Math.round((totalSpent / totalLimit) * 100) : 0}% utilized).`;
  }

  return `Local Summary (${ctx.currentMonth}): Total balance across ${ctx.accounts.length} accounts is ${formatCurrency(totalBalance, ctx.currency)}. Monthly income is ${formatCurrency(summary.income, ctx.currency)} and expenses are ${formatCurrency(summary.expense, ctx.currency)}. Ask me about your spending, top category, budgets, savings target, or whether you can afford a specific purchase.`;
}
