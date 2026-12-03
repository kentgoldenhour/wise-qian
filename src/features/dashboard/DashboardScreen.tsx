import { useMemo } from 'react';
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  PiggyBank,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { SummaryCard } from '@/components/shared/SummaryCard';
import { TransactionItem } from '@/components/shared/TransactionItem';
import { CashflowChart } from './CashflowChart';
import { CategorySpendingChart } from './CategorySpendingChart';
import { AIInsightCard } from './AIInsightCard';
import { formatCurrency } from '@/lib/format';
import {
  calculateMonthlyCashflow,
  calculateMonthlySummary,
  calculateSpendingByCategory,
} from '@/services/finance-engine';
import { generatePrimaryInsight } from '@/services/ai-engine/local-intelligence';
import type {
  Account,
  AppSettings,
  Budget,
  Category,
  NavigationTab,
  Transaction,
} from '@/types/finance';

interface DashboardScreenProps {
  accounts: Account[];
  categories: Category[];
  transactions: Transaction[];
  budgets: Budget[];
  settings: AppSettings;
  currentMonth: string;
  onNavigate: (tab: NavigationTab) => void;
}

export function DashboardScreen({
  accounts,
  categories,
  transactions,
  budgets,
  settings,
  currentMonth,
  onNavigate,
}: DashboardScreenProps) {
  const monthlySummary = useMemo(
    () => calculateMonthlySummary(transactions, currentMonth),
    [transactions, currentMonth]
  );

  const cashflowData = useMemo(
    () =>
      calculateMonthlyCashflow(transactions, ['2026-10', '2026-11', '2026-12']),
    [transactions]
  );

  const categorySpending = useMemo(
    () => calculateSpendingByCategory(transactions, categories, currentMonth),
    [transactions, categories, currentMonth]
  );

  const primaryInsight = useMemo(
    () =>
      generatePrimaryInsight({
        accounts,
        categories,
        transactions,
        budgets,
        currentMonth,
        currency: settings.currency,
        monthlySavingsTarget: settings.monthlySavingsTarget,
      }),
    [accounts, categories, transactions, budgets, currentMonth, settings]
  );

  const categoryMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c])),
    [categories]
  );
  const accountMap = useMemo(
    () => new Map(accounts.map((a) => [a.id, a])),
    [accounts]
  );

  const recentTransactions = useMemo(
    () =>
      [...transactions]
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, 5),
    [transactions]
  );

  return (
    <div className="space-y-5">
      {/* Page Title */}
      <div className="flex items-end justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-navy-subtle">
            Overview · Dec 2026
          </p>
          <h2 className="mt-0.5 text-xl font-bold tracking-tight text-navy sm:text-2xl">
            Financial Snapshot
          </h2>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onNavigate('activity')}
          className="hidden sm:inline-flex"
        >
          View Activity
        </Button>
      </div>

      {/* Income, Expense, Savings Summary */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <SummaryCard
          label="Monthly Income"
          value={formatCurrency(monthlySummary.income, settings.currency)}
          sublabel="Dec 2026 inflows"
          tone="positive"
          icon={<ArrowDownLeft className="h-4 w-4 text-emerald" />}
        />
        <SummaryCard
          label="Monthly Expenses"
          value={formatCurrency(monthlySummary.expense, settings.currency)}
          sublabel="Dec 2026 outflows"
          tone="expense"
          icon={<ArrowUpRight className="h-4 w-4 text-expense" />}
        />
        <SummaryCard
          label="Savings Summary"
          value={formatCurrency(monthlySummary.netSavings, settings.currency)}
          sublabel={`${monthlySummary.savingsRate}% of monthly income`}
          tone={monthlySummary.netSavings >= 0 ? 'positive' : 'expense'}
          icon={<PiggyBank className="h-4 w-4 text-navy-muted" />}
          className="col-span-2 sm:col-span-1"
        />
      </div>

      {/* AI Financial Insight */}
      <AIInsightCard
        insight={primaryInsight}
        onAskAssistant={() => onNavigate('assistant')}
      />

      {/* Charts Grid */}
      <div className="grid gap-4 lg:grid-cols-2">
        <CashflowChart data={cashflowData} currency={settings.currency} />
        <CategorySpendingChart
          items={categorySpending}
          currency={settings.currency}
        />
      </div>

      {/* Recent Transactions */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Transactions</CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onNavigate('activity')}
            className="text-xs text-navy-muted"
          >
            See all
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </CardHeader>
        <CardContent>
          <div className="divide-y divide-border">
            {recentTransactions.map((tx) => (
              <TransactionItem
                key={tx.id}
                transaction={tx}
                category={categoryMap.get(tx.categoryId)}
                account={accountMap.get(tx.accountId)}
                currency={settings.currency}
              />
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
