import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type {
  AccountViewMode,
  ActiveModal,
  ActivityFilter,
  AppState,
  BookData,
  BookSegment,
  Budget,
  HorizonPeriod,
  TabView,
  Transaction,
  Vault,
} from '../types/finance';
import { INITIAL_STATE, STORAGE_KEY } from '../data/initialState';
import { formatIDR } from '../utils/format';

interface ToastState {
  visible: boolean;
  message: string;
  color: string;
}

interface SakuSyncContextValue {
  state: AppState;
  book: BookData;
  modal: ActiveModal;
  toast: ToastState;
  showToast: (message: string, color?: string) => void;
  setTheme: (theme: 'dark' | 'light') => void;
  toggleTheme: () => void;
  togglePrivacy: () => void;
  setSegment: (segment: BookSegment) => void;
  setTab: (tab: TabView) => void;
  setActivityFilter: (filter: ActivityFilter) => void;
  setAccountViewMode: (mode: AccountViewMode) => void;
  setHorizon: (horizon: HorizonPeriod) => void;
  setSelectedPointIndex: (idx: number | null) => void;
  openModal: (modal: ActiveModal) => void;
  closeModal: () => void;
  recordTransaction: (params: {
    merchant: string;
    amount: number;
    category: string;
    accountId: string;
    source: Transaction['source'];
  }) => void;
  deleteTransaction: (txId: string) => void;
  allocateToVault: (params: { accountId: string; vaultId: string; amount: number }) => void;
  saveBudget: (budget: Omit<Budget, 'id' | 'spent'> & { id?: string; spent?: number }) => void;
  deleteBudget: (budgetId: string) => void;
  addVault: (vault: Omit<Vault, 'id'>) => void;
  exportCSV: () => void;
  resetAllData: () => void;
}

const SakuSyncContext = createContext<SakuSyncContextValue | null>(null);

function loadPersistedState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppState;
      if (parsed && parsed.books && parsed.books.pribadi && parsed.books.bisnis) {
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }
  return JSON.parse(JSON.stringify(INITIAL_STATE));
}

export function SakuSyncProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(loadPersistedState);
  const [modal, setModal] = useState<ActiveModal>({ type: 'none' });
  const [toast, setToast] = useState<ToastState>({ visible: false, message: '', color: 'var(--mint)' });

  // Sync HTML data-theme attribute & persist to localStorage
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  const showToast = useCallback((message: string, color = 'var(--mint)') => {
    setToast({ visible: true, message, color });
  }, []);

  useEffect(() => {
    if (!toast.visible) return;
    const t = setTimeout(() => setToast((prev) => ({ ...prev, visible: false })), 2600);
    return () => clearTimeout(t);
  }, [toast.visible, toast.message]);

  const setTheme = useCallback((theme: 'dark' | 'light') => {
    setState((prev) => ({ ...prev, theme }));
  }, []);

  const toggleTheme = useCallback(() => {
    setState((prev) => {
      const next = prev.theme === 'dark' ? 'light' : 'dark';
      showToast(next === 'light' ? 'Mode Titanium Light aktif' : 'Mode Liquid Glass Dark aktif', 'var(--accent-specular)');
      return { ...prev, theme: next };
    });
  }, [showToast]);

  const togglePrivacy = useCallback(() => {
    setState((prev) => {
      const next = !prev.privacy;
      showToast(next ? 'Mode Privasi aktif' : 'Saldo ditampilkan', 'var(--accent-specular)');
      return { ...prev, privacy: next };
    });
  }, [showToast]);

  const setSegment = useCallback((segment: BookSegment) => {
    setState((prev) => ({
      ...prev,
      segment,
      activityFilter: 'all',
      selectedPointIndex: null,
    }));
    showToast(segment === 'pribadi' ? 'Buku Pribadi aktif' : 'Buku Bisnis / Studio aktif', 'var(--accent-specular)');
  }, [showToast]);

  const setTab = useCallback((tab: TabView) => {
    setState((prev) => ({ ...prev, tab }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const setActivityFilter = useCallback((activityFilter: ActivityFilter) => {
    setState((prev) => ({ ...prev, activityFilter }));
  }, []);

  const setAccountViewMode = useCallback((accountViewMode: AccountViewMode) => {
    setState((prev) => ({ ...prev, accountViewMode }));
  }, []);

  const setHorizon = useCallback((horizon: HorizonPeriod) => {
    setState((prev) => ({ ...prev, horizon, selectedPointIndex: null }));
  }, []);

  const setSelectedPointIndex = useCallback((selectedPointIndex: number | null) => {
    setState((prev) => ({ ...prev, selectedPointIndex }));
  }, []);

  const openModal = useCallback((nextModal: ActiveModal) => {
    setModal(nextModal);
  }, []);

  const closeModal = useCallback(() => {
    setModal({ type: 'none' });
  }, []);

  const recordTransaction = useCallback(
    ({
      merchant,
      amount,
      category,
      accountId,
      source,
    }: {
      merchant: string;
      amount: number;
      category: string;
      accountId: string;
      source: Transaction['source'];
    }) => {
      setState((prev) => {
        const b = structuredClone(prev.books[prev.segment]);
        const acct = b.accounts.find((a) => a.id === accountId) || b.accounts[0];
        if (acct) acct.balance += amount;
        b.heroBalance += amount;

        const now = new Date();
        const hh = String(now.getHours()).padStart(2, '0');
        const mm = String(now.getMinutes()).padStart(2, '0');

        b.transactions.unshift({
          id: `tx-${Date.now()}`,
          merchant,
          category,
          amount,
          method: acct ? acct.name : 'BCA',
          accountId: acct ? acct.id : 'bca',
          source,
          time: `Baru saja, ${hh}:${mm}`,
        });

        const lastY = b.yearlySeries[b.yearlySeries.length - 1];
        const lastW = b.weeklySeries[b.weeklySeries.length - 1];
        if (amount < 0) {
          const abs = Math.abs(amount);
          const budget = b.budgets.find((bg) => bg.name === category) || b.budgets[0];
          if (budget) budget.spent += abs;
          b.safePool = Math.max(0, b.safePool - abs);
          b.safeDaily = Math.max(0, Math.round(b.safePool / Math.max(1, b.daysToPayday)));
          if (lastY) lastY.out += abs;
          if (lastW) lastW.out += abs;
        } else {
          b.monthlyInflow += amount;
          b.safePool += amount;
          b.safeDaily = Math.round(b.safePool / Math.max(1, b.daysToPayday));
          if (lastY) lastY.in += amount;
          if (lastW) lastW.in += amount;
        }

        return {
          ...prev,
          books: { ...prev.books, [prev.segment]: b },
        };
      });
    },
    []
  );

  const deleteTransaction = useCallback(
    (txId: string) => {
      setState((prev) => {
        const b = structuredClone(prev.books[prev.segment]);
        const idx = b.transactions.findIndex((t) => t.id === txId);
        if (idx === -1) return prev;
        const [tx] = b.transactions.splice(idx, 1);
        const acct = b.accounts.find((a) => a.id === tx.accountId);
        if (acct) acct.balance -= tx.amount;
        b.heroBalance -= tx.amount;
        if (tx.amount < 0) {
          const budget = b.budgets.find((bg) => bg.name === tx.category);
          if (budget) budget.spent = Math.max(0, budget.spent - Math.abs(tx.amount));
          b.safePool += Math.abs(tx.amount);
          b.safeDaily = Math.round(b.safePool / Math.max(1, b.daysToPayday));
        }
        return {
          ...prev,
          books: { ...prev.books, [prev.segment]: b },
        };
      });
      showToast('Transaksi dihapus & saldo dikembalikan', 'var(--amber)');
    },
    [showToast]
  );

  const allocateToVault = useCallback(
    ({ accountId, vaultId, amount }: { accountId: string; vaultId: string; amount: number }) => {
      setState((prev) => {
        const b = structuredClone(prev.books[prev.segment]);
        const acct = b.accounts.find((a) => a.id === accountId);
        const vault = b.vaults.find((v) => v.id === vaultId);
        if (!acct || !vault) return prev;

        acct.balance = Math.max(0, acct.balance - amount);
        vault.saved += amount;
        b.safePool = Math.max(0, b.safePool - amount);
        b.safeDaily = Math.max(0, Math.round(b.safePool / Math.max(1, b.daysToPayday)));

        b.transactions.unshift({
          id: `alok-${Date.now()}`,
          merchant: `Alokasi → ${vault.name}`,
          category: 'Tabungan & Vault',
          amount: -amount,
          method: acct.name,
          accountId: acct.id,
          source: 'ALOKASI',
          time: 'Baru saja',
        });

        return {
          ...prev,
          books: { ...prev.books, [prev.segment]: b },
        };
      });
      showToast(`Berhasil alokasikan ${formatIDR(amount)}!`, 'var(--mint)');
    },
    [showToast]
  );

  const saveBudget = useCallback(
    (payload: Omit<Budget, 'id' | 'spent'> & { id?: string; spent?: number }) => {
      setState((prev) => {
        const b = structuredClone(prev.books[prev.segment]);
        if (payload.featured) {
          b.budgets.forEach((item) => {
            item.featured = false;
          });
        }
        if (payload.id) {
          const existing = b.budgets.find((item) => item.id === payload.id);
          if (existing) {
            existing.name = payload.name;
            existing.limit = payload.limit;
            existing.icon = payload.icon;
            existing.color = payload.color;
            existing.featured = payload.featured;
          }
        } else {
          b.budgets.push({
            id: `bg-${Date.now()}`,
            name: payload.name,
            spent: payload.spent ?? 0,
            limit: payload.limit,
            featured: payload.featured,
            icon: payload.icon,
            color: payload.color,
          });
        }
        return {
          ...prev,
          books: { ...prev.books, [prev.segment]: b },
        };
      });
      showToast(payload.id ? `Kantong "${payload.name}" diperbarui` : `Kantong "${payload.name}" dibuat!`, 'var(--mint)');
    },
    [showToast]
  );

  const deleteBudget = useCallback(
    (budgetId: string) => {
      setState((prev) => {
        const b = structuredClone(prev.books[prev.segment]);
        if (b.budgets.length <= 1) {
          showToast('Minimal harus ada 1 kantong budget aktif', 'var(--amber)');
          return prev;
        }
        const wasFeatured = b.budgets.find((item) => item.id === budgetId)?.featured;
        b.budgets = b.budgets.filter((item) => item.id !== budgetId);
        if (wasFeatured && b.budgets[0]) b.budgets[0].featured = true;
        return {
          ...prev,
          books: { ...prev.books, [prev.segment]: b },
        };
      });
      showToast('Kantong budget dihapus', 'var(--amber)');
    },
    [showToast]
  );

  const addVault = useCallback(
    (vault: Omit<Vault, 'id'>) => {
      setState((prev) => {
        const b = structuredClone(prev.books[prev.segment]);
        b.vaults.push({
          ...vault,
          id: `v-${Date.now()}`,
        });
        return {
          ...prev,
          books: { ...prev.books, [prev.segment]: b },
        };
      });
      showToast(`Vault "${vault.name}" ditambahkan!`, 'var(--mint)');
    },
    [showToast]
  );

  const exportCSV = useCallback(() => {
    const b = state.books[state.segment];
    const header = 'Merchant,Kategori,Nominal,Metode,Sumber,Waktu\n';
    const rows = b.transactions
      .map((t) => `"${t.merchant}","${t.category}",${t.amount},"${t.method}","${t.source}","${t.time}"`)
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sakusync-${state.segment}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported sakusync-${state.segment}.csv`, 'var(--mint)');
  }, [state.books, state.segment, showToast]);

  const resetAllData = useCallback(() => {
    const fresh: AppState = JSON.parse(JSON.stringify(INITIAL_STATE));
    setState(fresh);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    showToast('Semua data direset ke kondisi awal', 'var(--amber)');
  }, [showToast]);

  const book = state.books[state.segment];

  return (
    <SakuSyncContext.Provider
      value={{
        state,
        book,
        modal,
        toast,
        showToast,
        setTheme,
        toggleTheme,
        togglePrivacy,
        setSegment,
        setTab,
        setActivityFilter,
        setAccountViewMode,
        setHorizon,
        setSelectedPointIndex,
        openModal,
        closeModal,
        recordTransaction,
        deleteTransaction,
        allocateToVault,
        saveBudget,
        deleteBudget,
        addVault,
        exportCSV,
        resetAllData,
      }}
    >
      {children}
    </SakuSyncContext.Provider>
  );
}

export function useSakuSync(): SakuSyncContextValue {
  const ctx = useContext(SakuSyncContext);
  if (!ctx) throw new Error('useSakuSync must be used inside SakuSyncProvider');
  return ctx;
}
