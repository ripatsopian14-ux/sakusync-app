import type { BudgetColorKey, BudgetIconKey } from '../types/finance';

export function formatIDR(amount: number, privacy = false, withDecimals = false): string {
  if (privacy) return '••••••••';
  const abs = Math.abs(amount);
  const formatted = new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: withDecimals ? 2 : 0,
    maximumFractionDigits: withDecimals ? 2 : 0,
  }).format(abs);
  const sign = amount < 0 ? '-' : '';
  return `${sign}Rp ${formatted}`;
}

export function formatShortIDR(amount: number, privacy = false): string {
  if (privacy) return '••••';
  const sign = amount < 0 ? '-' : '';
  const abs = Math.abs(amount);
  if (abs >= 1_000_000) {
    const jt = abs / 1_000_000;
    const txt = Number.isInteger(jt) ? String(jt) : jt.toFixed(1).replace('.', ',');
    return `${sign}Rp ${txt}jt`;
  }
  if (abs >= 1_000) return `${sign}Rp ${Math.round(abs / 1_000)}rb`;
  return `${sign}Rp ${abs}`;
}

export const BUDGET_COLORS: Record<BudgetColorKey, { hex: string; soft: string; label: string }> = {
  violet: { hex: '#B87BFF', soft: 'rgba(133, 56, 253, 0.20)', label: 'Violet' },
  mint: { hex: '#00E075', soft: 'rgba(0, 224, 117, 0.16)', label: 'Mint' },
  amber: { hex: '#F59E0B', soft: 'rgba(245, 158, 11, 0.18)', label: 'Amber' },
  sky: { hex: '#38BDF8', soft: 'rgba(56, 189, 248, 0.18)', label: 'Sky' },
  rose: { hex: '#FB7185', soft: 'rgba(251, 113, 133, 0.18)', label: 'Rose' },
};

export const BUDGET_ICON_LABELS: Record<BudgetIconKey, string> = {
  utensils: 'Makan',
  coffee: 'Ngopi',
  car: 'Transpor',
  bolt: 'Tagihan',
  bag: 'Belanja',
  heart: 'Kesehatan',
  home: 'Hunian',
  sparkle: 'Hiburan',
};

export function getSourceBadgeStyle(source: string): { label: string; bg: string; color: string } {
  if (source === 'WA_HOOK') return { label: 'WA HOOK', bg: 'var(--accent-soft)', color: 'var(--accent-specular)' };
  if (source === 'SCAN') return { label: 'SCAN OCR', bg: 'var(--mint-soft)', color: 'var(--mint)' };
  if (source === 'MANUAL') return { label: 'MANUAL', bg: 'var(--glass-pill)', color: 'var(--text-secondary)' };
  if (source === 'ALOKASI') return { label: 'ALOKASI', bg: 'var(--accent-soft)', color: 'var(--accent-specular)' };
  return { label: 'AUTO', bg: 'var(--mint-soft)', color: 'var(--mint)' };
}
