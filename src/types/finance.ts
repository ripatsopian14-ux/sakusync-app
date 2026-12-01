export type ThemeMode = 'dark' | 'light';
export type BookSegment = 'pribadi' | 'bisnis';
export type TabView = 'home' | 'statistik' | 'vaults' | 'akun';
export type ActivityFilter = 'all' | 'WA_HOOK' | 'SCAN' | 'MANUAL';
export type AccountViewMode = 'carousel' | 'list';
export type HorizonPeriod = '1B' | '3B' | '6B' | '1T';

export type BudgetColorKey = 'violet' | 'mint' | 'amber' | 'sky' | 'rose';
export type BudgetIconKey = 'utensils' | 'coffee' | 'car' | 'bolt' | 'bag' | 'heart' | 'home' | 'sparkle';
export type VaultIconKey = 'sun' | 'shield';

export interface Account {
  id: string;
  name: string;
  meta: string;
  balance: number;
  short: string;
  accent: string;
}

export interface Budget {
  id: string;
  name: string;
  spent: number;
  limit: number;
  featured: boolean;
  icon: BudgetIconKey;
  color: BudgetColorKey;
}

export interface Vault {
  id: string;
  name: string;
  icon: VaultIconKey;
  saved: number;
  target: number;
}

export interface CashflowPoint {
  label: string;
  full: string;
  in: number;
  out: number;
}

export interface Transaction {
  id: string;
  merchant: string;
  category: string;
  amount: number;
  method: string;
  accountId: string;
  source: 'WA_HOOK' | 'SCAN' | 'MANUAL' | 'AUTO' | 'ALOKASI';
  time: string;
}

export interface BookData {
  label: string;
  heroBalance: number;
  inflowPct: string;
  daysToPayday: number;
  safeDaily: number;
  safePool: number;
  safeDeduct: number;
  monthlyInflow: number;
  accounts: Account[];
  budgets: Budget[];
  vaults: Vault[];
  yearlySeries: CashflowPoint[];
  weeklySeries: CashflowPoint[];
  transactions: Transaction[];
}

export interface AppState {
  theme: ThemeMode;
  privacy: boolean;
  segment: BookSegment;
  tab: TabView;
  activityFilter: ActivityFilter;
  accountViewMode: AccountViewMode;
  horizon: HorizonPeriod;
  selectedPointIndex: number | null;
  books: Record<BookSegment, BookData>;
}

export type ActiveModal =
  | { type: 'none' }
  | { type: 'catat' }
  | { type: 'wa-hook'; initialMode: 'chat' | 'voice' }
  | { type: 'scan' }
  | { type: 'alokasi'; presetVaultId?: string }
  | { type: 'budget'; budgetId?: string }
  | { type: 'new-vault' }
  | { type: 'tx-detail'; txId: string };
