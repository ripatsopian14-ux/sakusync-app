import { useSakuSync } from '../context/SakuSyncContext';

export function AkunView() {
  const { state, book, toggleTheme, togglePrivacy, exportCSV, resetAllData, openModal } = useSakuSync();

  return (
    <div className="view-fade space-y-4 lg:space-y-5">
      <div className="px-1">
        <h2 className="font-display text-[20px] lg:text-[22px] font-bold">Akun &amp; Preferensi</h2>
        <p className="text-[11.5px]" style={{ color: 'var(--text-muted)' }}>
          Pengaturan tampilan, privasi, sinkronisasi WA, dan ekspor data
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Profile Card */}
        <div className="liquid-card p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center text-base font-bold font-display"
              style={{
                background: 'var(--avatar-bg)',
                border: '1px solid var(--avatar-border)',
                color: 'var(--avatar-text)',
              }}
            >
              RP
            </div>
            <div>
              <div className="font-display text-[16px] font-bold">Ripat Al-Nalarka</div>
              <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                Buku Aktif: <strong style={{ color: 'var(--accent-specular)' }}>{book.label}</strong> • LocalStorage Synced
              </div>
            </div>
          </div>
          <span className="text-[10px] font-bold px-2.5 py-1 rounded-full" style={{ background: 'var(--mint-soft)', color: 'var(--mint)' }}>
            AKTIF
          </span>
        </div>

        {/* WhatsApp Integration Status */}
        <div className="liquid-card p-5 flex items-center justify-between gap-3">
          <div>
            <div className="text-[13.5px] font-bold">WhatsApp Hook (Chat-to-Track)</div>
            <div className="text-[11.5px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
              Uji coba parser bahasa santai Indonesia &amp; Voice Mode
            </div>
          </div>
          <button
            type="button"
            onClick={() => openModal({ type: 'wa-hook', initialMode: 'chat' })}
            className="px-4 py-2 rounded-full text-xs font-bold text-white border-0 cursor-pointer shrink-0"
            style={{ background: 'var(--accent)' }}
          >
            Buka AI Hook
          </button>
        </div>

        {/* Display & Privacy Controls */}
        <div className="liquid-card p-5 space-y-4">
          <h3 className="font-display text-[14px] font-bold">Tampilan &amp; Privasi</h3>

          <div className="flex items-center justify-between">
            <div>
              <div className="text-[13px] font-semibold">Tema Liquid Glass</div>
              <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                {state.theme === 'dark' ? 'OLED Dark Glass' : 'Titanium Frosted Light'}
              </div>
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              className="px-3.5 py-1.5 rounded-full text-xs font-semibold border cursor-pointer"
              style={{ background: 'var(--glass-pill)', borderColor: 'var(--border-hairline)', color: 'var(--text-primary)' }}
            >
              Ubah ke {state.theme === 'dark' ? 'Light' : 'Dark'}
            </button>
          </div>

          <div className="flex items-center justify-between pt-3 border-t" style={{ borderColor: 'var(--border-hairline)' }}>
            <div>
              <div className="text-[13px] font-semibold">Mode Privasi Saldo</div>
              <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                Sensor nominal angka menjadi ••••••••
              </div>
            </div>
            <button
              type="button"
              onClick={togglePrivacy}
              className="px-3.5 py-1.5 rounded-full text-xs font-semibold border cursor-pointer"
              style={{
                background: state.privacy ? 'var(--accent-soft)' : 'var(--glass-pill)',
                borderColor: state.privacy ? 'var(--accent-specular)' : 'var(--border-hairline)',
                color: state.privacy ? 'var(--accent-specular)' : 'var(--text-primary)',
              }}
            >
              {state.privacy ? 'Aktif (Tersembunyi)' : 'Nonaktif'}
            </button>
          </div>
        </div>

        {/* Data Management */}
        <div className="liquid-card p-5 space-y-4">
          <h3 className="font-display text-[14px] font-bold">Manajemen Data Lokal</h3>

          <div className="flex items-center justify-between">
            <div>
              <div className="text-[13px] font-semibold">Ekspor Mutasi CSV</div>
              <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                Unduh laporan transaksi buku {book.label}
              </div>
            </div>
            <button
              type="button"
              onClick={exportCSV}
              className="px-3.5 py-1.5 rounded-full text-xs font-semibold border cursor-pointer"
              style={{ background: 'var(--mint-soft)', borderColor: 'rgba(0,224,117,0.25)', color: 'var(--mint)' }}
            >
              Download CSV
            </button>
          </div>

          <div className="flex items-center justify-between pt-3 border-t" style={{ borderColor: 'var(--border-hairline)' }}>
            <div>
              <div className="text-[13px] font-semibold">Reset Data Demo</div>
              <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                Kembalikan saldo &amp; mutasi ke pengaturan awal
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                if (window.confirm('Yakin ingin mereset semua data SakuSync ke awal?')) {
                  resetAllData();
                }
              }}
              className="px-3.5 py-1.5 rounded-full text-xs font-semibold border cursor-pointer"
              style={{ background: 'var(--coral-soft)', borderColor: 'rgba(255,75,75,0.25)', color: 'var(--coral)' }}
            >
              Reset
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
