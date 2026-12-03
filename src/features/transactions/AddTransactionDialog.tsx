import { useState } from 'react';
import { Dialog } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import type { Account, Category, TransactionType } from '@/types/finance';
import type { NewTransactionInput } from '@/hooks/useFinanceStore';
import { cn } from '@/lib/utils';

interface AddTransactionDialogProps {
  open: boolean;
  onClose: () => void;
  accounts: Account[];
  categories: Category[];
  onSubmit: (input: NewTransactionInput) => void;
}

export function AddTransactionDialog({
  open,
  onClose,
  accounts,
  categories,
  onSubmit,
}: AddTransactionDialogProps) {
  const [type, setType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState('');
  const [title, setTitle] = useState('');
  const [merchant, setMerchant] = useState('');
  const [categoryId, setCategoryId] = useState('cat-food');
  const [accountId, setAccountId] = useState(accounts[0]?.id ?? 'acc-main');
  const [date, setDate] = useState('2026-12-02');
  const [error, setError] = useState('');

  const filteredCategories = categories.filter((c) => c.type === type);

  const handleTypeChange = (nextType: TransactionType) => {
    setType(nextType);
    const firstMatch = categories.find((c) => c.type === nextType);
    if (firstMatch) setCategoryId(firstMatch.id);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amount.replace(/[^\d]/g, ''));
    if (!numericAmount || numericAmount <= 0) {
      setError('Enter a valid integer amount greater than 0.');
      return;
    }
    if (!title.trim()) {
      setError('Enter a short description for this transaction.');
      return;
    }

    onSubmit({
      type,
      amount: numericAmount,
      title: title.trim(),
      merchant: merchant.trim() || undefined,
      categoryId,
      accountId,
      date,
    });

    setAmount('');
    setTitle('');
    setMerchant('');
    setError('');
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Add Transaction"
      description="Saved locally to IndexedDB on your device."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Type Toggle */}
        <div className="grid grid-cols-2 gap-2 rounded-xl bg-subtle p-1">
          {(['expense', 'income'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => handleTypeChange(t)}
              className={cn(
                'rounded-lg py-2 text-xs font-semibold capitalize transition-colors',
                type === t
                  ? 'bg-surface text-navy shadow-sm'
                  : 'text-navy-subtle hover:text-navy'
              )}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Amount */}
        <div>
          <label className="mb-1 block text-xs font-medium text-navy-muted">
            Amount (IDR integer)
          </label>
          <input
            type="number"
            inputMode="numeric"
            min={1}
            step={1}
            placeholder="e.g. 125000"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full rounded-xl border border-border bg-canvas px-3.5 py-2.5 text-sm font-semibold tabular-nums text-navy outline-none focus:border-navy"
          />
        </div>

        {/* Title */}
        <div>
          <label className="mb-1 block text-xs font-medium text-navy-muted">
            Title
          </label>
          <input
            type="text"
            placeholder="e.g. Lunch at Warteg / Client Payment"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-xl border border-border bg-canvas px-3.5 py-2.5 text-sm text-navy outline-none focus:border-navy"
          />
        </div>

        {/* Category & Account */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-navy-muted">
              Category
            </label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full rounded-xl border border-border bg-canvas px-3 py-2.5 text-sm text-navy outline-none focus:border-navy"
            >
              {filteredCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-navy-muted">
              Account
            </label>
            <select
              value={accountId}
              onChange={(e) => setAccountId(e.target.value)}
              className="w-full rounded-xl border border-border bg-canvas px-3 py-2.5 text-sm text-navy outline-none focus:border-navy"
            >
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Date & Merchant */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-navy-muted">
              Date
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-xl border border-border bg-canvas px-3 py-2.5 text-sm text-navy outline-none focus:border-navy"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-navy-muted">
              Merchant (optional)
            </label>
            <input
              type="text"
              placeholder="e.g. Tokopedia"
              value={merchant}
              onChange={(e) => setMerchant(e.target.value)}
              className="w-full rounded-xl border border-border bg-canvas px-3 py-2.5 text-sm text-navy outline-none focus:border-navy"
            />
          </div>
        </div>

        {error && (
          <p className="rounded-lg bg-expense-soft px-3 py-2 text-xs text-expense">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            Save Transaction
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
