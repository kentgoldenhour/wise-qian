import { useCallback, useEffect, useMemo, useState } from 'react';
import { db } from '@/db/database';
import {
  CURRENT_DEMO_MONTH,
  DEMO_ACCOUNTS,
  DEMO_BUDGETS,
  DEMO_CATEGORIES,
  DEMO_GOALS,
  DEMO_SETTINGS,
  DEMO_TRANSACTIONS,
} from '@/db/demo-data';
import type {
  Account,
  AppSettings,
  BackupPayload,
  Budget,
  Category,
  CurrencyCode,
  SavingsGoal,
  Transaction,
} from '@/types/finance';

export interface NewTransactionInput {
  type: 'income' | 'expense';
  amount: number;
  title: string;
  merchant?: string;
  categoryId: string;
  accountId: string;
  date: string;
  notes?: string;
}

async function seedDatabaseIfEmpty() {
  const accountCount = await db.accounts.count();
  if (accountCount > 0) return;

  await db.transaction(
    'rw',
    [
      db.accounts,
      db.categories,
      db.transactions,
      db.budgets,
      db.goals,
      db.settings,
    ],
    async () => {
      await db.accounts.bulkPut(DEMO_ACCOUNTS);
      await db.categories.bulkPut(DEMO_CATEGORIES);
      await db.transactions.bulkPut(DEMO_TRANSACTIONS);
      await db.budgets.bulkPut(DEMO_BUDGETS);
      await db.goals.bulkPut(DEMO_GOALS);
      await db.settings.put(DEMO_SETTINGS);
    }
  );
}

export function useFinanceStore() {
  const [accounts, setAccounts] = useState<Account[]>(DEMO_ACCOUNTS);
  const [categories, setCategories] = useState<Category[]>(DEMO_CATEGORIES);
  const [transactions, setTransactions] =
    useState<Transaction[]>(DEMO_TRANSACTIONS);
  const [budgets, setBudgets] = useState<Budget[]>(DEMO_BUDGETS);
  const [goals, setGoals] = useState<SavingsGoal[]>(DEMO_GOALS);
  const [settings, setSettings] = useState<AppSettings>(DEMO_SETTINGS);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        await seedDatabaseIfEmpty();
        const [accs, cats, txs, bdgs, gls, cfg] = await Promise.all([
          db.accounts.toArray(),
          db.categories.toArray(),
          db.transactions.toArray(),
          db.budgets.toArray(),
          db.goals.toArray(),
          db.settings.get('default'),
        ]);
        if (!active) return;
        if (accs.length > 0) setAccounts(accs);
        if (cats.length > 0) setCategories(cats);
        if (txs.length > 0) setTransactions(txs);
        if (bdgs.length > 0) setBudgets(bdgs);
        if (gls.length > 0) setGoals(gls);
        if (cfg) setSettings(cfg);
      } catch (err) {
        console.error('Failed to initialize IndexedDB:', err);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const addTransaction = useCallback((input: NewTransactionInput) => {
    const cleanAmount = Math.max(0, Math.round(input.amount));
    if (cleanAmount <= 0) return;

    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      type: input.type,
      amount: cleanAmount,
      title: input.title.trim(),
      merchant: input.merchant?.trim() || undefined,
      categoryId: input.categoryId,
      accountId: input.accountId,
      date: input.date,
      notes: input.notes?.trim() || undefined,
      isDemo: false,
    };

    setTransactions((prev) => [newTx, ...prev]);
    setAccounts((prev) =>
      prev.map((acc) => {
        if (acc.id !== input.accountId) return acc;
        const delta = input.type === 'income' ? cleanAmount : -cleanAmount;
        return { ...acc, balance: acc.balance + delta };
      })
    );
    setSettings((prev) => ({ ...prev, demoModeActive: false }));

    void db.transaction(
      'rw',
      [db.transactions, db.accounts, db.settings],
      async () => {
        await db.transactions.put(newTx);
        const acc = await db.accounts.get(input.accountId);
        if (acc) {
          const delta = input.type === 'income' ? cleanAmount : -cleanAmount;
          await db.accounts.update(acc.id, { balance: acc.balance + delta });
        }
        await db.settings.update('default', { demoModeActive: false });
      }
    );
  }, []);

  const setCurrency = useCallback((currency: CurrencyCode) => {
    setSettings((prev) => ({ ...prev, currency }));
    void db.settings.update('default', { currency });
  }, []);

  const upsertBudget = useCallback(
    (categoryId: string, limit: number, month: string) => {
      const cleanLimit = Math.max(0, Math.round(limit));
      if (cleanLimit <= 0) return;

      setBudgets((prev) => {
        const existing = prev.find(
          (b) => b.categoryId === categoryId && b.month === month
        );
        const updated: Budget = existing
          ? { ...existing, limit: cleanLimit, isDemo: false }
          : {
              id: `bdg-${categoryId}-${month}`,
              categoryId,
              limit: cleanLimit,
              month,
              isDemo: false,
            };

        void db.budgets.put(updated);

        if (existing) {
          return prev.map((b) => (b.id === existing.id ? updated : b));
        }
        return [...prev, updated];
      });
    },
    []
  );

  const toggleLocalAi = useCallback((enabled: boolean) => {
    setSettings((prev) => ({ ...prev, localAiEnabled: enabled }));
    void db.settings.update('default', { localAiEnabled: enabled });
  }, []);

  const createBackupPayload = useCallback((): BackupPayload => {
    return {
      schemaVersion: 1,
      appName: 'wise钱',
      exportedAt: new Date().toISOString(),
      isDemoSnapshot: settings.demoModeActive,
      data: {
        accounts,
        categories,
        transactions,
        budgets,
        goals,
        settings,
      },
    };
  }, [accounts, categories, transactions, budgets, goals, settings]);

  const restoreFromBackup = useCallback((payload: BackupPayload) => {
    const nextAccounts = payload.data.accounts;
    const nextCategories = payload.data.categories;
    const nextTransactions = payload.data.transactions;
    const nextBudgets = payload.data.budgets ?? [];
    const nextGoals = payload.data.goals ?? [];
    const nextSettings = payload.data.settings;

    setAccounts(nextAccounts);
    setCategories(nextCategories);
    setTransactions(nextTransactions);
    setBudgets(nextBudgets);
    setGoals(nextGoals);
    if (nextSettings) setSettings(nextSettings);

    void db.transaction(
      'rw',
      [
        db.accounts,
        db.categories,
        db.transactions,
        db.budgets,
        db.goals,
        db.settings,
      ],
      async () => {
        await Promise.all([
          db.accounts.clear(),
          db.categories.clear(),
          db.transactions.clear(),
          db.budgets.clear(),
          db.goals.clear(),
        ]);
        await db.accounts.bulkPut(nextAccounts);
        await db.categories.bulkPut(nextCategories);
        await db.transactions.bulkPut(nextTransactions);
        await db.budgets.bulkPut(nextBudgets);
        await db.goals.bulkPut(nextGoals);
        if (nextSettings) await db.settings.put(nextSettings);
      }
    );
  }, []);

  const resetDemoData = useCallback(() => {
    setAccounts(DEMO_ACCOUNTS);
    setCategories(DEMO_CATEGORIES);
    setTransactions(DEMO_TRANSACTIONS);
    setBudgets(DEMO_BUDGETS);
    setGoals(DEMO_GOALS);
    setSettings(DEMO_SETTINGS);

    void db.transaction(
      'rw',
      [
        db.accounts,
        db.categories,
        db.transactions,
        db.budgets,
        db.goals,
        db.settings,
      ],
      async () => {
        await Promise.all([
          db.accounts.clear(),
          db.categories.clear(),
          db.transactions.clear(),
          db.budgets.clear(),
          db.goals.clear(),
        ]);
        await db.accounts.bulkPut(DEMO_ACCOUNTS);
        await db.categories.bulkPut(DEMO_CATEGORIES);
        await db.transactions.bulkPut(DEMO_TRANSACTIONS);
        await db.budgets.bulkPut(DEMO_BUDGETS);
        await db.goals.bulkPut(DEMO_GOALS);
        await db.settings.put(DEMO_SETTINGS);
      }
    );
  }, []);

  const currentMonth = useMemo(() => CURRENT_DEMO_MONTH, []);

  return {
    accounts,
    categories,
    transactions,
    budgets,
    goals,
    settings,
    currentMonth,
    addTransaction,
    upsertBudget,
    setCurrency,
    toggleLocalAi,
    createBackupPayload,
    restoreFromBackup,
    resetDemoData,
  };
}
