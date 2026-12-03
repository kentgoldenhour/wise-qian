import Dexie, { type Table } from 'dexie';
import type {
  Account,
  AppSettings,
  Budget,
  Category,
  SavingsGoal,
  Transaction,
} from '@/types/finance';

/**
 * IndexedDB database schema for wise钱 using Dexie.js.
 * All financial amounts are stored as integer IDR values on the user's device.
 */
export class WiseQianDatabase extends Dexie {
  accounts!: Table<Account, string>;
  categories!: Table<Category, string>;
  transactions!: Table<Transaction, string>;
  budgets!: Table<Budget, string>;
  goals!: Table<SavingsGoal, string>;
  settings!: Table<AppSettings, string>;

  constructor() {
    super('wise-qian-db');
    this.version(1).stores({
      accounts: 'id, type, name',
      categories: 'id, type, name',
      transactions: 'id, type, categoryId, accountId, date',
      budgets: 'id, categoryId, month',
      goals: 'id, targetDate',
      settings: 'id',
    });
  }
}

export const db = new WiseQianDatabase();
