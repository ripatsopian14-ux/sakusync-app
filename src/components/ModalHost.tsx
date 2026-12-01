import React, { useState, useEffect } from 'react';
import { useSakuSync } from '../context/SakuSyncContext';
import { BUDGET_COLORS, BUDGET_ICON_LABELS, formatIDR, formatShortIDR, getSourceBadgeStyle } from '../utils/format';
import { BudgetIcon, VaultIcon } from './Icons';
import type { BudgetColorKey, BudgetIconKey, VaultIconKey } from '../types/finance';

export function ModalHost() {
  const { modal, closeModal } = useSakuSync();
  const isOpen = modal.type !== 'none';

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) closeModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, closeModal]);

  return (
    <div
      className={`modal-backdrop ${isOpen ? 'open' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-hidden={!isOpen}
      onClick={(e) => {
        if (e.target === e.currentTarget) closeModal();
      }}
    >
      <div className="modal-sheet no-scrollbar">
        <div className="w-10 h-1 rounded-full mx-auto mb-3.5 md:hidden" style={{ background: 'var(--border-strong)' }} />
        {modal.type === 'catat' && <CatatModal />}
        {modal.type === 'wa-hook' && <WAHookModal initialMode={modal.initialMode} />}
        {modal.type === 'scan' && <ScanModal />}
        {modal.type === 'alokasi' && <AlokasiModal presetVaultId={modal.presetVaultId} />}
        {modal.type === 'budget' && <BudgetModal budgetId={modal.budgetId} />}
        {modal.type === 'new-vault' && <NewVaultModal />}
        {modal.type === 'tx-detail' && <TxDetailModal txId={modal.txId} />}
      </div>
    </div>
  );
}

function ModalHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  const { closeModal } = useSakuSync();
  return (
    <div className="flex items-start justify-between mb-4">
      <div>
        <h3 className="font-display text-[17px] font-bold leading-tight">{title}</h3>
        {subtitle && (
          <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
            {subtitle}
          </p>
        )}
      </div>
      <button
        type="button"
        onClick={closeModal}
        className="w-8 h-8 rounded-full flex items-center justify-center text-xs border-0 cursor-pointer"
        style={{ background: 'var(--glass-pill)', color: 'var(--text-muted)' }}
      >
        ✕
      </button>
    </div>
  );
}

function CatatModal() {
  const { book, recordTransaction, closeModal, showToast } = useSakuSync();
  const [txType, setTxType] = useState<'expense' | 'income'>('expense');
  const [merchant, setMerchant] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(book.budgets[0]?.name || 'Makan & Jajan');
  const [accountId, setAccountId] = useState(book.accounts[0]?.id || 'bca');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amount);
    if (!merchant.trim() || !num || num <= 0) {
      showToast('Mohon isi keterangan dan nominal dengan benar', 'var(--amber)');
      return;
    }
    const signed = txType === 'expense' ? -Math.abs(num) : Math.abs(num);
    recordTransaction({
      merchant: merchant.trim(),
      amount: signed,
      category: txType === 'income' ? 'Pemasukan' : category,
      accountId,
      source: 'MANUAL',
    });
    closeModal();
    showToast(`Tercatat: ${merchant.trim()} (${formatIDR(signed)})`, txType === 'income' ? 'var(--mint)' : 'var(--accent-specular)');
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5">
      <ModalHeader title="Catat Transaksi Baru" subtitle={`Buku ${book.label} • Tersimpan otomatis`} />

      <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl border" style={{ background: 'var(--glass-pill)', borderColor: 'var(--border-hairline)' }}>
        <button
          type="button"
          onClick={() => setTxType('expense')}
          className="py-2 rounded-xl text-xs font-bold border-0 cursor-pointer transition"
          style={{
            background: txType === 'expense' ? 'var(--coral-soft)' : 'transparent',
            color: txType === 'expense' ? 'var(--coral)' : 'var(--text-muted)',
          }}
        >
          Pengeluaran
        </button>
        <button
          type="button"
          onClick={() => setTxType('income')}
          className="py-2 rounded-xl text-xs font-bold border-0 cursor-pointer transition"
          style={{
            background: txType === 'income' ? 'var(--mint-soft)' : 'transparent',
            color: txType === 'income' ? 'var(--mint)' : 'var(--text-muted)',
          }}
        >
          Pemasukan
        </button>
      </div>

      <div>
        <label className="text-[11px] font-semibold block mb-1" style={{ color: 'var(--text-secondary)' }}>
          Keterangan / Merchant
        </label>
        <input
          type="text"
          className="field-input"
          placeholder="Contoh: Kopi Kenangan, Bensin, Gaji"
          value={merchant}
          onChange={(e) => setMerchant(e.target.value)}
          autoFocus
        />
      </div>

      <div>
        <label className="text-[11px] font-semibold block mb-1" style={{ color: 'var(--text-secondary)' }}>
          Nominal (Rp)
        </label>
        <input
          type="number"
          className="field-input num"
          placeholder="35000"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        {txType === 'expense' && (
          <div>
            <label className="text-[11px] font-semibold block mb-1" style={{ color: 'var(--text-secondary)' }}>
              Kantong Kategori
            </label>
            <select className="field-input text-xs" value={category} onChange={(e) => setCategory(e.target.value)}>
              {book.budgets.map((b) => (
                <option key={b.id} value={b.name} style={{ background: '#0e0e14', color: '#fff' }}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>
        )}
        <div className={txType === 'income' ? 'col-span-2' : ''}>
          <label className="text-[11px] font-semibold block mb-1" style={{ color: 'var(--text-secondary)' }}>
            Sumber Dana
          </label>
          <select className="field-input text-xs" value={accountId} onChange={(e) => setAccountId(e.target.value)}>
            {book.accounts.map((a) => (
              <option key={a.id} value={a.id} style={{ background: '#0e0e14', color: '#fff' }}>
                {a.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <button
        type="submit"
        className="w-full py-3 rounded-2xl text-sm font-bold text-white border-0 cursor-pointer transition hover:opacity-95"
        style={{ background: 'var(--accent)', boxShadow: '0 8px 24px rgba(133,56,253,0.4)' }}
      >
        Simpan Transaksi
      </button>
    </form>
  );
}

interface ChatMsg {
  role: 'user' | 'ai';
  text: string;
  meta?: string;
}

function WAHookModal({ initialMode }: { initialMode: 'chat' | 'voice' }) {
  const { book, recordTransaction, showToast } = useSakuSync();
  const [mode, setMode] = useState<'chat' | 'voice'>(initialMode);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: 'ai',
      text: `Halo Ripat! Ketik pengeluaran santai di sini (contoh: "Makan siang bebek 45rb qris bca" atau "Gaji masuk 5jt"). Saya langsung sinkronkan ke buku ${book.label}.`,
    },
  ]);

  const parseAndRecord = (raw: string) => {
    const text = raw.trim();
    if (!text) return;
    setMessages((prev) => [...prev, { role: 'user', text }]);
    setInput('');

    const lower = text.toLowerCase();
    const isIncome = lower.includes('gaji') || lower.includes('masuk') || lower.includes('dp') || lower.includes('terima');

    // Parse Indonesian shorthand amounts like 45rb, 45k, 5jt, 150000
    let parsedAmt = 35000;
    const match = lower.match(/(\d+(?:[.,]\d+)?)\s*(jt|juta|rb|ribu|k)?/);
    if (match) {
      let base = parseFloat(match[1].replace(',', '.'));
      const unit = match[2];
      if (unit === 'jt' || unit === 'juta') base *= 1_000_000;
      else if (unit === 'rb' || unit === 'ribu' || unit === 'k') base *= 1_000;
      else if (base < 1000) base *= 1000;
      parsedAmt = Math.round(base);
    }

    const acct =
      book.accounts.find((a) => lower.includes(a.short.toLowerCase()) || lower.includes(a.name.toLowerCase().split(' ')[0])) ||
      book.accounts[0];

    const matchedBudget =
      book.budgets.find((b) =>
        b.name
          .toLowerCase()
          .split(' ')
          .some((w) => w.length > 3 && lower.includes(w))
      ) || book.budgets[0];

    const merchant = text
      .replace(/(\d+(?:[.,]\d+)?)\s*(jt|juta|rb|ribu|k)?/gi, '')
      .replace(/\b(qris|bca|gopay|cash|tunai|pake|pakai|via)\b/gi, '')
      .trim() || (isIncome ? 'Pemasukan via WA' : 'Transaksi WA Hook');

    const signed = isIncome ? parsedAmt : -parsedAmt;
    recordTransaction({
      merchant: merchant.charAt(0).toUpperCase() + merchant.slice(1),
      amount: signed,
      category: isIncome ? 'Pemasukan' : matchedBudget?.name || 'Makan & Jajan',
      accountId: acct.id,
      source: 'WA_HOOK',
    });

    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          role: 'ai',
          text: isIncome
            ? `Pemasukan +${formatIDR(parsedAmt)} berhasil dicatat ke ${acct.name}!`
            : `Tercatat -${formatIDR(parsedAmt)} di ${acct.name} (${matchedBudget?.name || 'Umum'}).`,
          meta: 'SYNCED • WA_HOOK',
        },
      ]);
      showToast(`WA Hook synced: ${formatShortIDR(signed)}`, isIncome ? 'var(--mint)' : 'var(--accent-specular)');
    }, 300);
  };

  return (
    <div className="space-y-3.5">
      <ModalHeader title="SakuSync AI & WA Hook" subtitle="Chat-to-Track Parser & Voice Assistant" />

      <div className="grid grid-cols-2 gap-1.5 p-1 rounded-full border" style={{ background: 'var(--glass-pill)', borderColor: 'var(--border-hairline)' }}>
        <button
          type="button"
          onClick={() => setMode('chat')}
          className="py-1.5 rounded-full text-xs font-bold border-0 cursor-pointer"
          style={{
            background: mode === 'chat' ? 'var(--accent)' : 'transparent',
            color: mode === 'chat' ? '#fff' : 'var(--text-muted)',
          }}
        >
          Smart Chat
        </button>
        <button
          type="button"
          onClick={() => setMode('voice')}
          className="py-1.5 rounded-full text-xs font-bold border-0 cursor-pointer"
          style={{
            background: mode === 'voice' ? 'var(--accent)' : 'transparent',
            color: mode === 'voice' ? '#fff' : 'var(--text-muted)',
          }}
        >
          Voice Mode
        </button>
      </div>

      {mode === 'chat' ? (
        <div className="space-y-3">
          <div className="h-56 overflow-y-auto space-y-2.5 p-3 rounded-2xl border" style={{ background: 'var(--glass-input)', borderColor: 'var(--border-hairline)' }}>
            {messages.map((m, idx) => (
              <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className="max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed"
                  style={{
                    background: m.role === 'user' ? 'var(--accent)' : 'var(--glass-surface-strong)',
                    color: m.role === 'user' ? '#fff' : 'var(--text-primary)',
                    border: m.role === 'ai' ? '1px solid var(--border-hairline)' : 'none',
                  }}
                >
                  <div>{m.text}</div>
                  {m.meta && (
                    <div className="text-[9px] font-bold mt-1" style={{ color: 'var(--mint)' }}>
                      {m.meta}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
            {['Ngopi Kenangan 32rb bca', 'Bensin Pertamax 50rb gopay', 'DP Klien masuk 2.5jt bca'].map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => parseAndRecord(chip)}
                className="whitespace-nowrap px-2.5 py-1 rounded-full text-[10.5px] font-semibold border cursor-pointer"
                style={{ background: 'var(--glass-pill)', borderColor: 'var(--border-hairline)', color: 'var(--text-secondary)' }}
              >
                {chip}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              parseAndRecord(input);
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              className="field-input text-xs"
              placeholder="Ketik chat pengeluaran..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button
              type="submit"
              className="px-4 rounded-2xl text-xs font-bold text-white border-0 cursor-pointer shrink-0"
              style={{ background: 'var(--accent)' }}
            >
              Kirim
            </button>
          </form>
        </div>
      ) : (
        <div className="text-center py-4 space-y-4">
          <div className="flex items-center justify-center gap-1.5 h-16">
            {[0, 0.15, 0.3, 0.1, 0.25, 0.05, 0.2].map((d, i) => (
              <span key={i} className="eq-bar h-12" style={{ animationDelay: `${d}s` }} />
            ))}
          </div>
          <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            Simulasi Voice Note WhatsApp — pilih contoh suara di bawah:
          </p>
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => {
                setMode('chat');
                parseAndRecord('Beli makan siang soto betawi 42rb qris bca');
              }}
              className="w-full py-2.5 rounded-2xl text-xs font-semibold border cursor-pointer"
              style={{ background: 'var(--glass-pill)', borderColor: 'var(--border-hairline)', color: 'var(--text-primary)' }}
            >
              "Beli makan siang soto betawi 42rb qris bca"
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('chat');
                parseAndRecord('Bayar parkir stasiun 10rb cash');
              }}
              className="w-full py-2.5 rounded-2xl text-xs font-semibold border cursor-pointer"
              style={{ background: 'var(--glass-pill)', borderColor: 'var(--border-hairline)', color: 'var(--text-primary)' }}
            >
              "Bayar parkir stasiun 10rb cash"
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function ScanModal() {
  const { book, recordTransaction, closeModal, showToast } = useSakuSync();
  const handleConfirmScan = () => {
    const acct = book.accounts[0];
    const cat = book.budgets[0]?.name || 'Makan & Jajan';
    recordTransaction({
      merchant: 'Indomaret — Belanja Harian',
      amount: -74500,
      category: cat,
      accountId: acct.id,
      source: 'SCAN',
    });
    closeModal();
    showToast('Struk OCR berhasil dicatat (-Rp 74.500)', 'var(--mint)');
  };

  return (
    <div className="space-y-4">
      <ModalHeader title="AI Receipt OCR Scanner" subtitle="Ekstrak total & merchant otomatis dari foto struk" />

      <div className="relative h-44 rounded-2xl border overflow-hidden flex flex-col items-center justify-center p-4" style={{ background: 'var(--glass-input)', borderColor: 'var(--border-hairline)' }}>
        <div className="scan-laser absolute top-2 inset-x-4 h-0.5" style={{ background: 'linear-gradient(90deg, transparent, var(--mint), transparent)', boxShadow: '0 0 12px var(--mint)' }} />
        <div className="text-xs font-bold mb-1">INDOMARET POINT SUDIRMAN</div>
        <div className="text-[11px] num" style={{ color: 'var(--text-muted)' }}>26 Nov 2026 • 3 Items</div>
        <div className="num text-xl font-bold mt-2" style={{ color: 'var(--mint)' }}>Rp 74.500</div>
      </div>

      <button
        type="button"
        onClick={handleConfirmScan}
        className="w-full py-3 rounded-2xl text-sm font-bold text-black border-0 cursor-pointer"
        style={{ background: 'var(--mint)' }}
      >
        Catat Hasil Scan (-Rp 74.500)
      </button>
    </div>
  );
}

function AlokasiModal({ presetVaultId }: { presetVaultId?: string }) {
  const { book, allocateToVault, closeModal, showToast } = useSakuSync();
  const [accountId, setAccountId] = useState(book.accounts[0]?.id || 'bca');
  const [vaultId, setVaultId] = useState(presetVaultId || book.vaults[0]?.id || '');
  const [amount, setAmount] = useState('500000');

  const vault = book.vaults.find((v) => v.id === vaultId) || book.vaults[0];
  const addNum = Number(amount) || 0;
  const currentPct = vault ? Math.min(100, Math.round((vault.saved / Math.max(1, vault.target)) * 100)) : 0;
  const nextPct = vault ? Math.min(100, Math.round(((vault.saved + addNum) / Math.max(1, vault.target)) * 100)) : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vault || addNum <= 0) {
      showToast('Masukkan nominal alokasi yang valid', 'var(--amber)');
      return;
    }
    allocateToVault({ accountId, vaultId: vault.id, amount: addNum });
    closeModal();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <ModalHeader title="Alokasi ke Vault" subtitle="Pisahkan dana tabungan dari kas belanja harian" />

      <div>
        <label className="text-[11px] font-semibold block mb-1" style={{ color: 'var(--text-secondary)' }}>
          Dari Sumber Dana
        </label>
        <select className="field-input text-xs" value={accountId} onChange={(e) => setAccountId(e.target.value)}>
          {book.accounts.map((a) => (
            <option key={a.id} value={a.id} style={{ background: '#0e0e14', color: '#fff' }}>
              {a.name} ({formatIDR(a.balance)})
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="text-[11px] font-semibold block mb-1" style={{ color: 'var(--text-secondary)' }}>
          Tujuan Vault Impian
        </label>
        <select className="field-input text-xs" value={vaultId} onChange={(e) => setVaultId(e.target.value)}>
          {book.vaults.map((v) => (
            <option key={v.id} value={v.id} style={{ background: '#0e0e14', color: '#fff' }}>
              {v.name} ({formatShortIDR(v.saved)} / {formatShortIDR(v.target)})
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="text-[11px] font-semibold block mb-1" style={{ color: 'var(--text-secondary)' }}>
          Nominal Alokasi (Rp)
        </label>
        <input type="number" className="field-input num" value={amount} onChange={(e) => setAmount(e.target.value)} />
      </div>

      {vault && (
        <div className="rounded-2xl p-3 text-xs border" style={{ background: 'var(--glass-input)', borderColor: 'var(--border-hairline)' }}>
          Proyeksi <strong>{vault.name}</strong>: <span className="num">{currentPct}%</span> →{' '}
          <strong className="num" style={{ color: 'var(--mint)' }}>{nextPct}%</strong>
        </div>
      )}

      <button type="submit" className="w-full py-3 rounded-2xl text-sm font-bold text-white border-0 cursor-pointer" style={{ background: 'var(--accent)' }}>
        Alokasikan Sekarang
      </button>
    </form>
  );
}

function BudgetModal({ budgetId }: { budgetId?: string }) {
  const { book, saveBudget, deleteBudget, closeModal, showToast } = useSakuSync();
  const existing = budgetId ? book.budgets.find((b) => b.id === budgetId) : undefined;

  const [name, setName] = useState(existing?.name || '');
  const [limit, setLimit] = useState(String(existing?.limit || 1500000));
  const [icon, setIcon] = useState<BudgetIconKey>(existing?.icon || 'bag');
  const [color, setColor] = useState<BudgetColorKey>(existing?.color || 'violet');
  const [featured, setFeatured] = useState(existing?.featured ?? false);

  const numLimit = Math.max(0, Number(limit) || 0);
  const dailyEst = Math.round(numLimit / 30);
  const warn80 = Math.round(numLimit * 0.8);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || numLimit <= 0) {
      showToast('Isi nama kantong dan batas budget', 'var(--amber)');
      return;
    }
    saveBudget({ id: existing?.id, name: name.trim(), limit: numLimit, icon, color, featured });
    closeModal();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5">
      <ModalHeader title={existing ? 'Edit Kantong Budget' : 'Buat Kantong Budget Baru'} subtitle="Kustomisasi kategori, limit bulanan & warna" />

      {!existing && (
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {[
            { n: 'Belanja Bulanan', l: 2500000, i: 'bag' as BudgetIconKey },
            { n: 'Ngopi & Hangout', l: 750000, i: 'coffee' as BudgetIconKey },
            { n: 'Kesehatan', l: 1000000, i: 'heart' as BudgetIconKey },
          ].map((tpl) => (
            <button
              key={tpl.n}
              type="button"
              onClick={() => {
                setName(tpl.n);
                setLimit(String(tpl.l));
                setIcon(tpl.i);
              }}
              className="whitespace-nowrap px-2.5 py-1 rounded-full text-[10.5px] font-semibold border cursor-pointer"
              style={{ background: 'var(--glass-pill)', borderColor: 'var(--border-hairline)', color: 'var(--text-secondary)' }}
            >
              {tpl.n}
            </button>
          ))}
        </div>
      )}

      <div>
        <label className="text-[11px] font-semibold block mb-1" style={{ color: 'var(--text-secondary)' }}>
          Nama Kantong
        </label>
        <input type="text" className="field-input" placeholder="Contoh: Makan & Jajan" value={name} onChange={(e) => setName(e.target.value)} />
      </div>

      <div>
        <div className="flex justify-between items-center mb-1">
          <label className="text-[11px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
            Limit Bulanan (Rp)
          </label>
          <div className="flex gap-1">
            {[250000, 500000, 1000000].map((inc) => (
              <button
                key={inc}
                type="button"
                onClick={() => setLimit(String(numLimit + inc))}
                className="px-2 py-0.5 rounded-full text-[9.5px] font-bold border-0 cursor-pointer"
                style={{ background: 'var(--accent-soft)', color: 'var(--accent-specular)' }}
              >
                +{inc / 1000 >= 1000 ? `${inc / 1000000}jt` : `${inc / 1000}rb`}
              </button>
            ))}
          </div>
        </div>
        <input type="number" className="field-input num" value={limit} onChange={(e) => setLimit(e.target.value)} />
      </div>

      {/* Live Preview */}
      <div className="rounded-2xl p-3 text-[11px] space-y-1 border" style={{ background: 'var(--glass-input)', borderColor: 'var(--border-hairline)' }}>
        <div className="flex justify-between">
          <span style={{ color: 'var(--text-muted)' }}>Estimasi aman per hari:</span>
          <strong className="num">{formatIDR(dailyEst)} / hari</strong>
        </div>
        <div className="flex justify-between">
          <span style={{ color: 'var(--text-muted)' }}>Peringatan dini 80%:</span>
          <strong className="num" style={{ color: 'var(--amber)' }}>{formatIDR(warn80)}</strong>
        </div>
      </div>

      {/* Icon & Color Pickers */}
      <div>
        <label className="text-[11px] font-semibold block mb-1.5" style={{ color: 'var(--text-secondary)' }}>
          Ikon Kategori
        </label>
        <div className="grid grid-cols-4 gap-1.5">
          {(Object.keys(BUDGET_ICON_LABELS) as BudgetIconKey[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setIcon(key)}
              className="py-2 rounded-xl flex flex-col items-center gap-1 border cursor-pointer"
              style={{
                background: icon === key ? 'var(--accent-soft)' : 'var(--glass-pill)',
                borderColor: icon === key ? 'var(--accent-specular)' : 'var(--border-hairline)',
                color: icon === key ? 'var(--accent-specular)' : 'var(--text-secondary)',
              }}
            >
              <BudgetIcon icon={key} size={15} />
              <span className="text-[9.5px]">{BUDGET_ICON_LABELS[key]}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between pt-1">
        <div className="flex items-center gap-2">
          {(Object.keys(BUDGET_COLORS) as BudgetColorKey[]).map((ck) => (
            <button
              key={ck}
              type="button"
              onClick={() => setColor(ck)}
              className="w-6 h-6 rounded-full cursor-pointer transition"
              style={{
                background: BUDGET_COLORS[ck].hex,
                border: color === ck ? '2.5px solid #fff' : '2px solid transparent',
                transform: color === ck ? 'scale(1.15)' : 'scale(1)',
              }}
              aria-label={ck}
            />
          ))}
        </div>

        <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
          <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} className="accent-[#8538FD]" />
          Pin ke Home
        </label>
      </div>

      <div className="flex gap-2 pt-1">
        {existing && (
          <button
            type="button"
            onClick={() => {
              deleteBudget(existing.id);
              closeModal();
            }}
            className="px-4 py-3 rounded-2xl text-xs font-bold border-0 cursor-pointer"
            style={{ background: 'var(--coral-soft)', color: 'var(--coral)' }}
          >
            Hapus
          </button>
        )}
        <button type="submit" className="flex-1 py-3 rounded-2xl text-sm font-bold text-white border-0 cursor-pointer" style={{ background: 'var(--accent)' }}>
          {existing ? 'Simpan Perubahan' : 'Buat Kantong'}
        </button>
      </div>
    </form>
  );
}

function NewVaultModal() {
  const { addVault, closeModal, showToast } = useSakuSync();
  const [name, setName] = useState('');
  const [target, setTarget] = useState('10000000');
  const [saved, setSaved] = useState('0');
  const [icon, setIcon] = useState<VaultIconKey>('sun');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const tNum = Number(target) || 0;
    const sNum = Number(saved) || 0;
    if (!name.trim() || tNum <= 0) {
      showToast('Isi nama vault dan nominal target', 'var(--amber)');
      return;
    }
    addVault({ name: name.trim(), target: tNum, saved: sNum, icon });
    closeModal();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5">
      <ModalHeader title="Buat Vault Sinking Fund" subtitle="Target tabungan terpisah dari budget harian" />

      <div>
        <label className="text-[11px] font-semibold block mb-1" style={{ color: 'var(--text-secondary)' }}>
          Nama Target Vault
        </label>
        <input type="text" className="field-input" placeholder="Contoh: Beli MacBook, Liburan Jepang" value={name} onChange={(e) => setName(e.target.value)} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-[11px] font-semibold block mb-1" style={{ color: 'var(--text-secondary)' }}>
            Target (Rp)
          </label>
          <input type="number" className="field-input num" value={target} onChange={(e) => setTarget(e.target.value)} />
        </div>
        <div>
          <label className="text-[11px] font-semibold block mb-1" style={{ color: 'var(--text-secondary)' }}>
            Saldo Awal (Rp)
          </label>
          <input type="number" className="field-input num" value={saved} onChange={(e) => setSaved(e.target.value)} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {(
          [
            { key: 'sun', label: 'Impian / Gaya Hidup' },
            { key: 'shield', label: 'Dana Darurat / Aman' },
          ] as { key: VaultIconKey; label: string }[]
        ).map((opt) => (
          <button
            key={opt.key}
            type="button"
            onClick={() => setIcon(opt.key)}
            className="p-2.5 rounded-2xl flex items-center justify-center gap-2 text-xs font-semibold border cursor-pointer"
            style={{
              background: icon === opt.key ? 'var(--accent-soft)' : 'var(--glass-pill)',
              borderColor: icon === opt.key ? 'var(--accent-specular)' : 'var(--border-hairline)',
              color: icon === opt.key ? 'var(--accent-specular)' : 'var(--text-secondary)',
            }}
          >
            <VaultIcon type={opt.key} size={14} />
            <span>{opt.label}</span>
          </button>
        ))}
      </div>

      <button type="submit" className="w-full py-3 rounded-2xl text-sm font-bold text-white border-0 cursor-pointer" style={{ background: 'var(--accent)' }}>
        Simpan Vault
      </button>
    </form>
  );
}

function TxDetailModal({ txId }: { txId: string }) {
  const { book, state, deleteTransaction, closeModal } = useSakuSync();
  const tx = book.transactions.find((t) => t.id === txId);
  if (!tx) return null;

  const badge = getSourceBadgeStyle(tx.source);
  const isPos = tx.amount > 0;

  return (
    <div className="space-y-4">
      <ModalHeader title="Detail Transaksi" subtitle={tx.time} />

      <div className="rounded-2xl p-4 text-center border" style={{ background: 'var(--glass-input)', borderColor: 'var(--border-hairline)' }}>
        <div className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
          {tx.merchant}
        </div>
        <div className="num text-2xl font-bold mt-1" style={{ color: isPos ? 'var(--mint)' : 'var(--coral)' }}>
          {isPos ? '+' : ''}
          {formatIDR(tx.amount, state.privacy)}
        </div>
        <div className="inline-block mt-2 px-2.5 py-0.5 rounded-full text-[10px] font-bold" style={{ background: badge.bg, color: badge.color }}>
          {badge.label}
        </div>
      </div>

      <div className="text-xs space-y-2 px-1">
        <div className="flex justify-between">
          <span style={{ color: 'var(--text-muted)' }}>Kategori</span>
          <span className="font-semibold">{tx.category}</span>
        </div>
        <div className="flex justify-between">
          <span style={{ color: 'var(--text-muted)' }}>Metode / Rekening</span>
          <span className="font-semibold">{tx.method}</span>
        </div>
      </div>

      <button
        type="button"
        onClick={() => {
          deleteTransaction(tx.id);
          closeModal();
        }}
        className="w-full py-3 rounded-2xl text-xs font-bold border-0 cursor-pointer"
        style={{ background: 'var(--coral-soft)', color: 'var(--coral)' }}
      >
        Hapus &amp; Kembalikan Saldo
      </button>
    </div>
  );
}
