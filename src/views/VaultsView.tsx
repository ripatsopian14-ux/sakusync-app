import { useSakuSync } from '../context/SakuSyncContext';
import { BUDGET_COLORS, formatIDR, formatShortIDR } from '../utils/format';
import { BudgetIcon, RingIcon, VaultIcon } from '../components/Icons';

export function VaultsView() {
  const { state, book, openModal } = useSakuSync();

  const totalLimit = book.budgets.reduce((sum, b) => sum + b.limit, 0);
  const totalSpent = book.budgets.reduce((sum, b) => sum + b.spent, 0);
  const overallPct = totalLimit > 0 ? Math.min(100, Math.round((totalSpent / totalLimit) * 100)) : 0;

  return (
    <div className="view-fade space-y-5">
      {/* Header + Monthly Budget Allocation Summary */}
      <div className="liquid-card p-5">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div>
            <h2 className="font-display text-[20px] font-bold">Kantong Budget &amp; Vaults</h2>
            <p className="text-[11.5px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
              Atur batas belanja bulanan &amp; amplop tabungan terpisah ({book.label})
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => openModal({ type: 'budget' })}
              className="px-3.5 py-2 rounded-full text-[11px] font-bold text-white border-0 cursor-pointer transition hover:opacity-90"
              style={{ background: 'var(--accent)', boxShadow: '0 6px 18px rgba(133,56,253,0.38)' }}
            >
              + Kantong
            </button>
            <button
              type="button"
              onClick={() => openModal({ type: 'new-vault' })}
              className="px-3.5 py-2 rounded-full text-[11px] font-bold border cursor-pointer transition"
              style={{ background: 'var(--glass-pill)', borderColor: 'var(--border-hairline)', color: 'var(--text-primary)' }}
            >
              + Vault
            </button>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t" style={{ borderColor: 'var(--border-hairline)' }}>
          <div className="flex items-center justify-between text-xs mb-2">
            <span style={{ color: 'var(--text-secondary)' }}>
              Total Alokasi Terpakai:{' '}
              <strong className="num" style={{ color: 'var(--text-primary)' }}>
                {formatIDR(totalSpent, state.privacy)}
              </strong>{' '}
              / {formatShortIDR(totalLimit, state.privacy)}
            </span>
            <span className="num font-bold" style={{ color: overallPct >= 80 ? 'var(--amber)' : 'var(--mint)' }}>
              {overallPct}%
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full overflow-hidden" style={{ background: 'var(--glass-pill)' }}>
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${overallPct}%`,
                background: overallPct >= 100 ? 'var(--coral)' : overallPct >= 80 ? 'var(--amber)' : 'var(--accent)',
              }}
            />
          </div>
        </div>
      </div>

      {/* KANTONG BUDGETING */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="font-display text-[15px] font-bold">Kantong Pengeluaran ({book.budgets.length})</h3>
          <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
            Klik untuk edit / pin ke Home
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {book.budgets.map((b) => {
            const pct = Math.min(100, Math.round((b.spent / Math.max(1, b.limit)) * 100));
            const rawPct = Math.round((b.spent / Math.max(1, b.limit)) * 100);
            const c = BUDGET_COLORS[b.color] || BUDGET_COLORS.violet;
            const isOver = rawPct >= 100;
            const isWarn = rawPct >= 80 && !isOver;

            return (
              <div
                key={b.id}
                role="button"
                tabIndex={0}
                onClick={() => openModal({ type: 'budget', budgetId: b.id })}
                onKeyDown={(e) => e.key === 'Enter' && openModal({ type: 'budget', budgetId: b.id })}
                className="liquid-card p-4 cursor-pointer hover:-translate-y-0.5"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-2xl flex items-center justify-center shrink-0" style={{ background: c.soft, color: c.hex }}>
                      <BudgetIcon icon={b.icon} size={16} />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[13.5px] font-bold truncate">{b.name}</span>
                        {b.featured && (
                          <span className="text-[8.5px] font-bold px-1.5 py-0.2 rounded-full" style={{ background: 'var(--accent-soft)', color: 'var(--accent-specular)' }}>
                            PINNED
                          </span>
                        )}
                      </div>
                      <div className="text-[10.5px] num" style={{ color: 'var(--text-muted)' }}>
                        Limit: {formatIDR(b.limit, state.privacy)} / bln
                      </div>
                    </div>
                  </div>
                  <span
                    className="num text-[11px] font-bold px-2 py-0.5 rounded-full shrink-0"
                    style={{
                      background: isOver ? 'var(--coral-soft)' : isWarn ? 'var(--amber-soft)' : 'var(--glass-pill)',
                      color: isOver ? 'var(--coral)' : isWarn ? 'var(--amber)' : c.hex,
                    }}
                  >
                    {rawPct}%
                  </span>
                </div>

                <div className="w-full h-2 rounded-full overflow-hidden mb-2" style={{ background: 'var(--glass-pill)' }}>
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${pct}%`,
                      background: isOver ? 'var(--coral)' : isWarn ? 'var(--amber)' : c.hex,
                    }}
                  />
                </div>

                <div className="flex justify-between text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                  <span>Terpakai: <strong className="num">{formatIDR(b.spent, state.privacy)}</strong></span>
                  <span>Sisa: <strong className="num">{formatIDR(Math.max(0, b.limit - b.spent), state.privacy)}</strong></span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* SINKING FUNDS VAULTS */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="font-display text-[15px] font-bold">Sinking Funds &amp; Vaults ({book.vaults.length})</h3>
          <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
            Klik untuk isi saldo vault
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {book.vaults.map((v) => {
            const pct = Math.min(100, Math.round((v.saved / Math.max(1, v.target)) * 100));
            const color = v.icon === 'shield' ? 'var(--mint)' : 'var(--accent-specular)';
            return (
              <div
                key={v.id}
                role="button"
                tabIndex={0}
                onClick={() => openModal({ type: 'alokasi', presetVaultId: v.id })}
                onKeyDown={(e) => e.key === 'Enter' && openModal({ type: 'alokasi', presetVaultId: v.id })}
                className="liquid-card p-4 cursor-pointer hover:-translate-y-0.5 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <RingIcon pct={pct} ringColor={color}>
                    <VaultIcon type={v.icon} size={15} />
                  </RingIcon>
                  <div className="min-w-0">
                    <div className="text-[13.5px] font-bold truncate">{v.name}</div>
                    <div className="num text-[11.5px] mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                      {formatIDR(v.saved, state.privacy)}{' '}
                      <span style={{ color: 'var(--text-muted)' }}>/ {formatShortIDR(v.target, state.privacy)}</span>
                    </div>
                  </div>
                </div>
                <span className="num text-xs font-bold px-2.5 py-1 rounded-full shrink-0" style={{ background: 'var(--glass-pill)', color }}>
                  {pct}%
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
