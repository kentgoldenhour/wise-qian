export type NavigationTab =
  | 'home'
  | 'activity'
  | 'budgets'
  | 'assistant'
  | 'profile';

export type TransactionType = 'income' | 'expense';

export type CurrencyCode = 'IDR' | 'USD' | 'SGD';

export type AccountType = 'bank' | 'ewallet' | 'cash' | 'savings';

export interface Account {
  id: string;
  name: string;
  type: AccountType;
  /** Integer amount in base currency units (e.g., IDR) */
  balance: number;
  institution?: string;
  isDemo?: boolean;
}

export interface Category {
  id: string;
  name: string;
  type: TransactionType;
  icon: string;
  color: string;
  isDemo?: boolean;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  /** Positive integer amount in base currency units (e.g., IDR) */
  amount: number;
  title: string;
  merchant?: string;
  categoryId: string;
  accountId: string;
  /** ISO date string YYYY-MM-DD */
  date: string;
  notes?: string;
  isDemo?: boolean;
}

export interface Budget {
  id: string;
  categoryId: string;
  /** Monthly limit as integer IDR */
  limit: number;
  /** YYYY-MM */
  month: string;
  isDemo?: boolean;
}

export interface SavingsGoal {
  id: string;
  name: string;
  /** Integer target amount in IDR */
  targetAmount: number;
  /** Integer saved amount in IDR */
  currentAmount: number;
  targetDate: string;
  color: string;
  isDemo?: boolean;
}

export interface AppSettings {
  id: string;
  currency: CurrencyCode;
  displayName: string;
  monthlySavingsTarget: number;
  localAiEnabled: boolean;
  demoModeActive: boolean;
}

export type InsightSeverity = 'positive' | 'warning' | 'info';

export interface AIInsight {
  id: string;
  title: string;
  summary: string;
  recommendation: string;
  severity: InsightSeverity;
  sourceLayer: 'rule-engine' | 'local-llm';
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  sourceLayer?: 'rule-engine' | 'local-llm' | 'fallback';
}

export interface BackupPayload {
  schemaVersion: number;
  appName: 'wise钱';
  exportedAt: string;
  isDemoSnapshot: boolean;
  data: {
    accounts: Account[];
    categories: Category[];
    transactions: Transaction[];
    budgets: Budget[];
    goals: SavingsGoal[];
    settings: AppSettings;
  };
}
