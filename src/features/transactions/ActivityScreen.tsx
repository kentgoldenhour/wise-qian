import { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { TransactionItem } from '@/components/shared/TransactionItem';
import { EmptyState } from '@/components/shared/EmptyState';
import { formatCurrency, getMonthKey } from '@/lib/format';
import type {
  Account,
  Category,
  CurrencyCode,
  Transaction,
  TransactionType,
} from '@/types/finance';
import { cn } from '@/lib/utils';

interface ActivityScreenProps {
  accounts: Account[];
  categories: Category[];
  transactions: Transaction[];
  currency: CurrencyCode;
}

const MONTH_OPTIONS = [
  { value: 'all', label: 'All Dates' },
  { value: '2026-12', label: 'Dec 2026' },
  { value: '2026-11', label: 'Nov 2026' },
  { value: '2026-10', label: 'Oct 2026' },
];

export function ActivityScreen({
  accounts,
  categories,
  transactions,
  currency,
}: ActivityScreenProps) {
  const [search, setSearch] = useState('');
  const [monthFilter, setMonthFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState<'all' | TransactionType>('all');

  const categoryMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c])),
    [categories]
  );
  const accountMap = useMemo(
    () => new Map(accounts.map((a) => [a.id, a])),
    [accounts]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...transactions]
      .filter((tx) => {
        if (monthFilter !== 'all' && getMonthKey(tx.date) !== monthFilter) {
          return false;
        }
        if (categoryFilter !== 'all' && tx.categoryId !== categoryFilter) {
          return false;
        }
        if (typeFilter !== 'all' && tx.type !== typeFilter) {
          return false;
        }
        if (q) {
          const catName = categoryMap.get(tx.categoryId)?.name.toLowerCase() ?? '';
          const matchTitle = tx.title.toLowerCase().includes(q);
          const matchMerchant = tx.merchant?.toLowerCase().includes(q) ?? false;
          const matchCat = catName.includes(q);
          if (!matchTitle && !matchMerchant && !matchCat) return false;
        }
        return true;
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [
    transactions,
    monthFilter,
    categoryFilter,
    typeFilter,
    search,
    categoryMap,
  ]);

  const totals = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const tx of filtered) {
      if (tx.type === 'income') income += tx.amount;
      else expense += tx.amount;
    }
    return { income, expense };
  }, [filtered]);

  const clearFilters = () => {
    setSearch('');
    setMonthFilter('all');
    setCategoryFilter('all');
    setTypeFilter('all');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-navy-subtle">
            Transactions
          </p>
          <h2 className="mt-0.5 text-xl font-bold tracking-tight text-navy sm:text-2xl">
            Activity
          </h2>
        </div>
        <span className="text-xs text-navy-subtle">
          {filtered.length} {filtered.length === 1 ? 'entry' : 'entries'}
        </span>
      </div>

      {/* Income / Expense Indicators */}
      <div className="grid grid-cols-2 gap-3">
        <Card className="p-3.5">
          <div className="flex items-center gap-1.5 text-xs text-navy-subtle">
            <ArrowDownLeft className="h-3.5 w-3.5 text-emerald" />
            <span>Filtered Income</span>
          </div>
          <p className="mt-1 text-base font-bold tabular-nums text-emerald">
            {formatCurrency(totals.income, currency)}
          </p>
        </Card>
        <Card className="p-3.5">
          <div className="flex items-center gap-1.5 text-xs text-navy-subtle">
            <ArrowUpRight className="h-3.5 w-3.5 text-expense" />
            <span>Filtered Expenses</span>
          </div>
          <p className="mt-1 text-base font-bold tabular-nums text-expense">
            {formatCurrency(totals.expense, currency)}
          </p>
        </Card>
      </div>

      {/* Search & Filters */}
      <Card className="space-y-3 p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-subtle" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search merchant, title, or category..."
            className="w-full rounded-xl border border-border bg-canvas py-2.5 pl-9 pr-3 text-sm text-navy outline-none focus:border-navy"
          />
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          <select
            aria-label="Filter by date"
            value={monthFilter}
            onChange={(e) => setMonthFilter(e.target.value)}
            className="rounded-xl border border-border bg-canvas px-3 py-2 text-xs font-medium text-navy outline-none focus:border-navy"
          >
            {MONTH_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-xl border border-border bg-canvas px-3 py-2 text-xs font-medium text-navy outline-none focus:border-navy"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          <div className="col-span-2 grid grid-cols-3 gap-1 rounded-xl bg-subtle p-1 sm:col-span-1">
            {(['all', 'expense', 'income'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={cn(
                  'rounded-lg py-1.5 text-[11px] font-semibold capitalize transition-colors',
                  typeFilter === t
                    ? 'bg-surface text-navy shadow-sm'
                    : 'text-navy-subtle hover:text-navy'
                )}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Transaction List */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<SlidersHorizontal className="h-5 w-5" />}
          title="No matching transactions"
          description="Try clearing your search query or adjusting the month and category filters."
          actionLabel="Reset Filters"
          onAction={clearFilters}
        />
      ) : (
        <Card>
          <CardContent className="pt-3">
            <div className="divide-y divide-border">
              {filtered.map((tx) => (
                <TransactionItem
                  key={tx.id}
                  transaction={tx}
                  category={categoryMap.get(tx.categoryId)}
                  account={accountMap.get(tx.accountId)}
                  currency={currency}
                />
              ))}
            </div>
          </CardContent>
        </Card>
      )}

    </div>
  );
}
