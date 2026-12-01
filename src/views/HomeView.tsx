import React, { useState } from 'react';
import { useSakuSync } from '../context/SakuSyncContext';
import { BUDGET_COLORS, formatIDR, formatShortIDR, getSourceBadgeStyle } from '../utils/format';
import { BudgetIcon, RingIcon, VaultIcon } from '../components/Icons';
import type { ActivityFilter } from '../types/finance';

const WEEKLY_BARS = [
  { day: 'S', pct: 82, active: true },
  { day: 'S', pct: 46, active: false },
  { day: 'R', pct: 60, active: false },
  { day: 'K', pct: 34, active: false },
  { day: 'J', pct: 74, active: false },
  { day: 'S', pct: 52, active: false },
  { day: 'M', pct: 28, active: false },
];

export function HomeView() {
  const {
    state,
    book,
    setTab,
    setActivityFilter,
    openModal,
    recordTransaction,
    allocateToVault,
    showToast,
  } = useSakuSync();

  const [sheenPos, setSheenPos] = useState({ mx: '28%', my: '12%' });

  // Right-column Quick Widget State
  const [quickMode, setQuickMode] = useState<'catat' | 'alokasi'>('catat');
  const [quickMerchant, setQuickMerchant] = useState('');
  const [quickAmount, setQuickAmount] = useState('50000');
  const [quickAccountId, setQuickAccountId] = useState(book.accounts[0]?.id || '');
  const [quickCategory, setQuickCategory] = useState(book.budgets[0]?.name || '');
  const [quickVaultId, setQuickVaultId] = useState(book.vaults[0]?.id || '');

  const handleHeroPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setSheenPos({ mx: `${x.toFixed(1)}%`, my: `${y.toFixed(1)}%` });
  };

  const heroFormatted = new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Math.abs(book.heroBalance));
  const heroSign = book.heroBalance < 0 ? '-' : '';

  const totalOutMonth = book.yearlySeries[book.yearlySeries.length - 1]?.out || 3710000;
  const featuredBudget = book.budgets.find((bg) => bg.featured) || book.budgets[0];
  const spentPct = featuredBudget ? Math.round((featuredBudget.spent / Math.max(1, featuredBudget.limit)) * 100) : 0;

  const filteredTx = book.transactions.filter((t) =>
    state.activityFilter === 'all' ? true : t.source === state.activityFilter
  );

  const selectedAcct = book.accounts.find((a) => a.id === quickAccountId) || book.accounts[0];
  const selectedVault = book.vaults.find((v) => v.id === quickVaultId) || book.vaults[0];

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(quickAmount);
    if (!num || num <= 0) {
      showToast('Masukkan nominal yang valid', 'var(--amber)');
      return;
    }

    if (quickMode === 'catat') {
      const label = quickMerchant.trim() || 'Pengeluaran Cepat';
      recordTransaction({
        merchant: label,
        amount: -Math.abs(num),
        category: quickCategory || book.budgets[0]?.name || 'Makan & Jajan',
        accountId: selectedAcct.id,
        source: 'MANUAL',
      });
      setQuickMerchant('');
      showToast(`Tercatat: ${label} (-${formatIDR(num)})`, 'var(--accent-specular)');
    } else {
      if (!selectedVault) return;
      allocateToVault({
        accountId: selectedAcct.id,
        vaultId: selectedVault.id,
        amount: Math.abs(num),
      });
    }
  };

  return (
    <div className="view-fade">
      {/* 3-COLUMN DESKTOP BENTO (Natural height, aligned bottom edges, zero blank gaps) */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-stretch">
        {/* ================= COLUMN 1 (LEFT): Hero Balance + Recent Transactions ================= */}
        <div className="md:col-span-6 lg:col-span-4 flex flex-col gap-3.5">
          {/* HERO LIQUID GLASS CARD */}
          <div
            className="liquid-hero p-4"
            onPointerMove={handleHeroPointerMove}
            style={{ '--mx': sheenPos.mx, '--my': sheenPos.my } as React.CSSProperties}
          >
            <div className="specular-sheen" />
            <svg className="hero-arcs" viewBox="0 0 220 220" fill="none">
              <circle cx="150" cy="70" r="56" stroke="white" strokeWidth="1" />
              <circle cx="150" cy="70" r="88" stroke="white" strokeWidth="1" />
              <circle cx="150" cy="70" r="120" stroke="white" strokeWidth="1" />
            </svg>

            <div className="relative z-10 flex items-center justify-between mb-1">
              <span className="text-[11px] font-medium tracking-wide" style={{ color: 'var(--text-secondary)' }}>
                Saldo Aktif • {book.label}
              </span>
              <button
                type="button"
                onClick={() => setTab('statistik')}
                title="Lihat Analitik"
                className="w-6 h-6 rounded-full flex items-center justify-center border-0 cursor-pointer transition"
                style={{ background: 'rgba(255,255,255,0.12)', color: 'var(--text-primary)' }}
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m9 18 6-6-6-6" />
                </svg>
              </button>
            </div>

            <div className="relative z-10 num text-[28px] xl:text-[32px] font-bold leading-none mt-1" style={{ color: 'var(--text-primary)' }}>
              {state.privacy ? (
                '••••••••'
              ) : (
                <>
                  {heroSign}Rp {heroFormatted}
                  <span style={{ opacity: 0.36, fontSize: '0.62em', fontWeight: 500 }}>,00</span>
                </>
              )}
            </div>

            <div
              className="relative z-10 mt-2.5 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold"
              style={{ background: 'rgba(255,255,255,0.08)', color: 'var(--text-secondary)' }}
            >
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: 'var(--mint)' }} />
              <span>Safe to Spend:</span>
              <strong className="num" style={{ color: 'var(--mint)' }}>{formatIDR(book.safeDaily, state.privacy)}/hr</strong>
            </div>

            {/* 4 Compact Action Droplets */}
            <div className="relative z-10 grid grid-cols-4 gap-2 mt-4">
              <button type="button" onClick={() => openModal({ type: 'catat' })} className="glass-tile py-2 px-1 flex flex-col items-center gap-1">
                <span className="w-6 h-6 rounded-full flex items-center justify-center" style={{ background: 'rgba(255,255,255,0.08)' }}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round">
                    <path d="M12 5v14" /><path d="M5 12h14" />
                  </svg>
                </span>
                <span className="text-[10px] font-semibold">Catat</span>
              </button>

              <button
                type="button"
                onClick={() => openModal({ type: 'wa-hook', initialMode: 'chat' })}
                className="glass-tile py-2 px-1 flex flex-col items-center gap-1"
                style={{ borderColor: 'rgba(196, 144, 255, 0.35)' }}
              >
                <span className="w-6 h-6 rounded-full flex items-center justify-center" style={{ background: 'var(--accent-soft)', color: 'var(--accent-specular)' }}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                  </svg>
                </span>
                <span className="text-[10px] font-semibold" style={{ color: 'var(--accent-specular)' }}>WA Hook</span>
              </button>

              <button type="button" onClick={() => openModal({ type: 'scan' })} className="glass-tile py-2 px-1 flex flex-col items-center gap-1">
                <span className="w-6 h-6 rounded-full flex items-center justify-center" style={{ background: 'rgba(255,255,255,0.08)' }}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 7V5a2 2 0 0 1 2-2h2" /><path d="M17 3h2a2 2 0 0 1 2 2v2" /><path d="M21 17v2a2 2 0 0 1-2 2h-2" /><path d="M7 21H5a2 2 0 0 1-2-2v-2" /><path d="M7 12h10" />
                  </svg>
                </span>
                <span className="text-[10px] font-semibold">Scan</span>
              </button>

              <button type="button" onClick={() => openModal({ type: 'alokasi' })} className="glass-tile py-2 px-1 flex flex-col items-center gap-1">
                <span className="w-6 h-6 rounded-full flex items-center justify-center" style={{ background: 'rgba(255,255,255,0.08)' }}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m17 2 4 4-4 4" /><path d="M3 11v-1a4 4 0 0 1 4-4h14" /><path d="m7 22-4-4 4-4" /><path d="M21 13v1a4 4 0 0 1-4 4H3" />
                  </svg>
                </span>
                <span className="text-[10px] font-semibold">Alokasi</span>
              </button>
            </div>
          </div>

          {/* RECENT TRANSACTIONS CARD */}
          <div className="liquid-card p-3.5 flex-1 flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-[14px] font-bold">Aktivitas Terbaru</h3>
              <div className="flex items-center gap-1">
                {(
                  [
                    { id: 'all', label: 'Semua' },
                    { id: 'WA_HOOK', label: 'WA' },
                    { id: 'SCAN', label: 'Scan' },
                  ] as { id: ActivityFilter; label: string }[]
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setActivityFilter(f.id)}
                    className="px-2 py-0.5 rounded-full text-[9px] font-semibold border cursor-pointer transition"
                    style={{
                      background: state.activityFilter === f.id ? 'var(--accent-soft)' : 'var(--glass-pill)',
                      borderColor: state.activityFilter === f.id ? 'var(--accent-specular)' : 'var(--border-hairline)',
                      color: state.activityFilter === f.id ? 'var(--accent-specular)' : 'var(--text-muted)',
                    }}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="divide-y" style={{ borderColor: 'var(--border-hairline)' }}>
              {filteredTx.length === 0 ? (
                <div className="py-5 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
                  Belum ada transaksi untuk filter ini.
                </div>
              ) : (
                filteredTx.slice(0, 4).map((t) => {
                  const badge = getSourceBadgeStyle(t.source);
                  const isPos = t.amount > 0;
                  return (
                    <div
                      key={t.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => openModal({ type: 'tx-detail', txId: t.id })}
                      onKeyDown={(e) => e.key === 'Enter' && openModal({ type: 'tx-detail', txId: t.id })}
                      className="py-2 first:pt-0 last:pb-0 flex items-center justify-between gap-2 cursor-pointer hover:opacity-85 transition"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
                          style={{
                            background: isPos ? 'var(--mint-soft)' : 'var(--glass-pill)',
                            color: isPos ? 'var(--mint)' : 'var(--text-secondary)',
                          }}
                        >
                          {isPos ? (
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M12 19V5" /><path d="m5 12 7-7 7 7" />
                            </svg>
                          ) : (
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M12 5v14" /><path d="m19 12-7 7-7-7" />
                            </svg>
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="text-[12px] font-semibold truncate">{t.merchant}</div>
                          <div className="flex items-center gap-1 text-[9px]" style={{ color: 'var(--text-muted)' }}>
                            <span className="truncate">{t.time}</span>
                            <span className="px-1.5 rounded-full text-[8px] font-bold" style={{ background: badge.bg, color: badge.color }}>
                              {badge.label}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="num text-[12px] font-bold" style={{ color: isPos ? 'var(--mint)' : 'var(--coral)' }}>
                          {isPos ? '+' : ''}
                          {formatIDR(t.amount, state.privacy)}
                        </div>
                        <div className="text-[9px]" style={{ color: 'var(--text-muted)' }}>
                          {t.method}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* ================= COLUMN 2 (MIDDLE): 2 KPIs + Weekly Bar Chart + Limit Kantong ================= */}
        <div className="md:col-span-6 lg:col-span-4 flex flex-col gap-3.5">
          {/* TOP 2 MINI KPI CARDS */}
          <div className="grid grid-cols-2 gap-3">
            <div className="liquid-card p-3.5">
              <div className="text-[10.5px] font-medium" style={{ color: 'var(--text-muted)' }}>
                Pemasukan Bulan Ini
              </div>
              <div className="flex items-center justify-between gap-1.5 mt-1.5">
                <span className="num text-[16px] xl:text-[18px] font-bold">
                  {formatShortIDR(book.monthlyInflow, state.privacy)}
                </span>
                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full" style={{ background: 'var(--mint-soft)', color: 'var(--mint)' }}>
                  {book.inflowPct}
                </span>
              </div>
            </div>

            <div className="liquid-card p-3.5">
              <div className="text-[10.5px] font-medium" style={{ color: 'var(--text-muted)' }}>
                Pengeluaran Bulan Ini
              </div>
              <div className="flex items-center justify-between gap-1.5 mt-1.5">
                <span className="num text-[16px] xl:text-[18px] font-bold">
                  {formatShortIDR(totalOutMonth, state.privacy)}
                </span>
                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full" style={{ background: 'var(--coral-soft)', color: 'var(--coral)' }}>
                  {spentPct}%
                </span>
              </div>
            </div>
          </div>

          {/* WEEKLY ACTIVITY BAR CHART CARD */}
          <div className="liquid-card p-3.5">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-display text-[13.5px] font-bold">Aktivitas Mingguan</h3>
              <button
                type="button"
                onClick={() => setTab('statistik')}
                className="px-2 py-0.5 rounded-full text-[9.5px] font-semibold border cursor-pointer"
                style={{ background: 'var(--glass-pill)', borderColor: 'var(--border-hairline)', color: 'var(--text-secondary)' }}
              >
                Minggu ini ▾
              </button>
            </div>

            <div className="flex items-end justify-between gap-3">
              <div>
                <div className="num text-[22px] font-bold leading-none">
                  {featuredBudget ? formatShortIDR(featuredBudget.spent, state.privacy) : 'Rp 1,5jt'}
                </div>
                <div className="text-[10px] font-semibold mt-1" style={{ color: 'var(--mint)' }}>
                  ▲ Terkontrol minggu ini
                </div>
              </div>

              <div className="flex items-end gap-1.5 h-12">
                {WEEKLY_BARS.map((bar, idx) => (
                  <div key={idx} className="flex flex-col items-center gap-0.5 h-full justify-end">
                    <div
                      className="w-2 rounded-full transition-all"
                      style={{
                        height: `${bar.pct}%`,
                        background: bar.active ? 'var(--accent)' : 'var(--glass-pill)',
                        boxShadow: bar.active ? '0 0 10px rgba(133, 56, 253, 0.45)' : 'none',
                      }}
                    />
                    <span className="text-[8.5px] font-semibold" style={{ color: bar.active ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                      {bar.day}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* KANTONG BUDGET */}
          <div className="liquid-card p-3.5 flex-1 flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-[14px] font-bold">Limit Kantong &amp; Tagihan</h3>
              <button
                type="button"
                onClick={() => setTab('vaults')}
                className="text-[10.5px] font-semibold bg-transparent border-0 cursor-pointer"
                style={{ color: 'var(--accent-specular)' }}
              >
                Semua &gt;
              </button>
            </div>

            <div className="space-y-2">
              {book.budgets.slice(0, 4).map((b) => {
                const c = BUDGET_COLORS[b.color] || BUDGET_COLORS.violet;
                const pct = Math.min(100, Math.round((b.spent / Math.max(1, b.limit)) * 100));
                const rawPct = Math.round((b.spent / Math.max(1, b.limit)) * 100);
                const rem = Math.max(0, b.limit - b.spent);
                const isWarn = rawPct >= 80;

                return (
                  <div
                    key={b.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => openModal({ type: 'budget', budgetId: b.id })}
                    onKeyDown={(e) => e.key === 'Enter' && openModal({ type: 'budget', budgetId: b.id })}
                    className="p-2 rounded-2xl border cursor-pointer transition hover:border-white/20"
                    style={{ background: 'var(--glass-input)', borderColor: 'var(--border-hairline)' }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="w-7 h-7 rounded-xl flex items-center justify-center shrink-0" style={{ background: c.soft, color: c.hex }}>
                          <BudgetIcon icon={b.icon} size={13} />
                        </div>
                        <div className="min-w-0">
                          <div className="text-[12px] font-semibold truncate">{b.name}</div>
                          <div className="text-[9.5px]" style={{ color: isWarn ? 'var(--amber)' : 'var(--text-muted)' }}>
                            {rawPct}% terpakai {isWarn ? '• Waspada' : ''}
                          </div>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="num text-[11.5px] font-bold">{formatShortIDR(rem, state.privacy)}</div>
                        <div className="text-[9px]" style={{ color: 'var(--text-muted)' }}>sisa</div>
                      </div>
                    </div>

                    <div className="w-full h-1 rounded-full mt-1.5 overflow-hidden" style={{ background: 'var(--glass-pill)' }}>
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${pct}%`,
                          background: rawPct >= 100 ? 'var(--coral)' : isWarn ? 'var(--amber)' : c.hex,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ================= COLUMN 3 (RIGHT): Compact Quick Input + Frosted Account & Vaults ================= */}
        <div className="md:col-span-12 lg:col-span-4 flex flex-col gap-3.5">
          {/* COMPACT QUICK CATAT / ALOKASI WIDGET */}
          <form onSubmit={handleQuickSubmit} className="liquid-card p-3.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-[14px] font-bold">
                {quickMode === 'catat' ? 'Catat Cepat' : 'Isi Vault Cepat'}
              </h3>
              <div className="inline-flex p-0.5 rounded-full border" style={{ background: 'var(--glass-pill)', borderColor: 'var(--border-hairline)' }}>
                <button
                  type="button"
                  onClick={() => setQuickMode('catat')}
                  className="px-2.5 py-0.5 rounded-full text-[9.5px] font-bold border-0 cursor-pointer transition"
                  style={{
                    background: quickMode === 'catat' ? 'var(--accent)' : 'transparent',
                    color: quickMode === 'catat' ? '#fff' : 'var(--text-muted)',
                  }}
                >
                  Catat
                </button>
                <button
                  type="button"
                  onClick={() => setQuickMode('alokasi')}
                  className="px-2.5 py-0.5 rounded-full text-[9.5px] font-bold border-0 cursor-pointer transition"
                  style={{
                    background: quickMode === 'alokasi' ? 'var(--accent)' : 'transparent',
                    color: quickMode === 'alokasi' ? '#fff' : 'var(--text-muted)',
                  }}
                >
                  Vault
                </button>
              </div>
            </div>

            {quickMode === 'catat' ? (
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  className="field-input text-xs py-2 px-3"
                  placeholder="Keterangan (Kopi...)"
                  value={quickMerchant}
                  onChange={(e) => setQuickMerchant(e.target.value)}
                />
                <select className="field-input text-xs py-2 px-2.5" value={quickCategory} onChange={(e) => setQuickCategory(e.target.value)}>
                  {book.budgets.map((b) => (
                    <option key={b.id} value={b.name} style={{ background: '#0e0e14', color: '#fff' }}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <select className="field-input text-xs py-2 px-3" value={quickVaultId} onChange={(e) => setQuickVaultId(e.target.value)}>
                {book.vaults.map((v) => (
                  <option key={v.id} value={v.id} style={{ background: '#0e0e14', color: '#fff' }}>
                    {v.name} ({formatShortIDR(v.saved)} / {formatShortIDR(v.target)})
                  </option>
                ))}
              </select>
            )}

            <div className="p-2.5 rounded-2xl border" style={{ background: 'var(--glass-input)', borderColor: 'var(--border-hairline)' }}>
              <div className="flex items-center justify-between text-[9.5px] mb-1" style={{ color: 'var(--text-muted)' }}>
                <span>Nominal</span>
                <div className="flex gap-1">
                  {[25000, 50000, 100000].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setQuickAmount(String(val))}
                      className="px-1.5 py-0.2 rounded-full border-0 cursor-pointer text-[9px] font-bold"
                      style={{ background: 'var(--accent-soft)', color: 'var(--accent-specular)' }}
                    >
                      {val / 1000}rb
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="num text-sm font-bold" style={{ color: 'var(--text-muted)' }}>Rp</span>
                <input
                  type="number"
                  className="w-full bg-transparent border-0 outline-none num text-[19px] font-bold"
                  style={{ color: 'var(--text-primary)' }}
                  value={quickAmount}
                  onChange={(e) => setQuickAmount(e.target.value)}
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <select className="field-input text-xs py-2 px-2.5 flex-1" value={quickAccountId} onChange={(e) => setQuickAccountId(e.target.value)}>
                {book.accounts.map((a) => (
                  <option key={a.id} value={a.id} style={{ background: '#0e0e14', color: '#fff' }}>
                    {a.name}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="px-4 py-2.5 rounded-2xl text-xs font-bold text-white border-0 cursor-pointer transition hover:opacity-95 shrink-0"
                style={{ background: 'var(--accent)', boxShadow: '0 6px 18px rgba(133, 56, 253, 0.38)' }}
              >
                {quickMode === 'catat' ? 'Simpan' : 'Alokasi'}
              </button>
            </div>
          </form>

          {/* COMPACT FROSTED ACCOUNT & VAULTS CARD */}
          <div className="liquid-card p-3.5 flex-1 flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-[13.5px] font-bold">Sumber Dana &amp; Vaults</h3>
              <button
                type="button"
                onClick={() => setTab('vaults')}
                className="text-[10.5px] font-semibold bg-transparent border-0 cursor-pointer"
                style={{ color: 'var(--accent-specular)' }}
              >
                Kelola &gt;
              </button>
            </div>

            {book.accounts[0] && (
              <div
                className="rounded-2xl p-3 relative overflow-hidden border"
                style={{
                  background: 'var(--glass-hero)',
                  borderColor: 'var(--border-strong)',
                }}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10.5px] font-bold tracking-wide" style={{ color: 'var(--text-secondary)' }}>
                    {book.accounts[0].name}
                  </span>
                  <span className="text-[9px] font-bold px-2 py-0.2 rounded-full" style={{ background: 'var(--mint-soft)', color: 'var(--mint)' }}>
                    Utama
                  </span>
                </div>
                <div className="num text-[18px] font-bold">{formatIDR(book.accounts[0].balance, state.privacy)}</div>
                <div className="flex items-center justify-between mt-1.5 text-[9.5px]" style={{ color: 'var(--text-muted)' }}>
                  <span>{book.accounts[0].meta}</span>
                  <span>+{book.accounts.length - 1} akun</span>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              {book.vaults.slice(0, 2).map((v) => {
                const pct = Math.min(100, Math.round((v.saved / Math.max(1, v.target)) * 100));
                const ringColor = v.icon === 'shield' ? 'var(--mint)' : 'var(--accent-specular)';
                return (
                  <div
                    key={v.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => openModal({ type: 'alokasi', presetVaultId: v.id })}
                    onKeyDown={(e) => e.key === 'Enter' && openModal({ type: 'alokasi', presetVaultId: v.id })}
                    className="p-2.5 rounded-2xl border cursor-pointer transition hover:border-white/25 flex items-center gap-2"
                    style={{ background: 'var(--glass-input)', borderColor: 'var(--border-hairline)' }}
                  >
                    <RingIcon pct={pct} ringColor={ringColor}>
                      <VaultIcon type={v.icon} size={12} />
                    </RingIcon>
                    <div className="min-w-0">
                      <div className="text-[11px] font-bold truncate">{v.name}</div>
                      <div className="num text-[9.5px]" style={{ color: ringColor }}>
                        {pct}% • {formatShortIDR(v.saved, state.privacy)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
