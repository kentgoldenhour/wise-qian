import type {
  Account,
  Category,
  CurrencyCode,
  Transaction,
} from '@/types/finance';
import { formatCurrency, formatShortDate } from '@/lib/format';
import { CategoryIcon } from './CategoryIcon';
import { cn } from '@/lib/utils';

interface TransactionItemProps {
  transaction: Transaction;
  category?: Category;
  account?: Account;
  currency: CurrencyCode;
}

export function TransactionItem({
  transaction,
  category,
  account,
  currency,
}: TransactionItemProps) {
  const isIncome = transaction.type === 'income';
  const signedAmount = isIncome ? transaction.amount : -transaction.amount;

  return (
    <div className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1">
      <div className="flex min-w-0 items-center gap-3">
        <CategoryIcon
          icon={category?.icon ?? 'Tag'}
          color={category?.color ?? '#64748B'}
        />
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-navy">
            {transaction.title}
          </p>
          <p className="truncate text-xs text-navy-subtle">
            {category?.name ?? 'Other'}
            {account ? ` · ${account.name}` : ''}
            {` · ${formatShortDate(transaction.date)}`}
          </p>
        </div>
      </div>
      <div className="shrink-0 text-right">
        <p
          className={cn(
            'text-sm font-semibold tabular-nums',
            isIncome ? 'text-emerald' : 'text-navy'
          )}
        >
          {formatCurrency(signedAmount, currency, { signed: true })}
        </p>
        {transaction.merchant && (
          <p className="max-w-[110px] truncate text-[11px] text-navy-subtle">
            {transaction.merchant}
          </p>
        )}
      </div>
    </div>
  );
}
