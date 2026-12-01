import React from 'react';
import { useSakuSync } from '../context/SakuSyncContext';
import type { TabView } from '../types/finance';

const NAV_ITEMS: { id: TabView; label: string; icon: React.ReactNode }[] = [
  {
    id: 'home',
    label: 'Home',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>
    ),
  },
  {
    id: 'statistik',
    label: 'Statistik',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 3v18h18" />
        <path d="m19 9-5 5-4-4-3 3" />
      </svg>
    ),
  },
  {
    id: 'vaults',
    label: 'Vaults',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <rect width="18" height="14" x="3" y="5" rx="3" />
        <path d="M16 12h4" />
        <circle cx="16" cy="12" r="1" fill="currentColor" />
      </svg>
    ),
  },
  {
    id: 'akun',
    label: 'Akun',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="8" r="4" />
        <path d="M20 21a8 8 0 0 0-16 0" />
      </svg>
    ),
  },
];

export function DesktopTopBar() {
  const { state, setSegment, togglePrivacy, toggleTheme, openModal } = useSakuSync();

  return (
    <header className="hidden md:flex items-center justify-between gap-4 pb-3 px-1 relative z-20">
      {/* Left: Brand Mark + Greeting */}
      <div className="flex items-center gap-3.5">
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
          style={{
            background: 'var(--orb-bg)',
            boxShadow: '0 6px 18px rgba(133, 56, 253, 0.35)',
            color: '#FFFFFF',
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2L14.3 9.7L22 12L14.3 14.3L12 22L9.7 14.3L2 12L9.7 9.7L12 2Z" />
          </svg>
        </div>
        <div>
          <div className="text-[11px] font-medium leading-none" style={{ color: 'var(--text-muted)' }}>
            Selamat pagi, SakuSync Terminal
          </div>
          <h1 className="font-display text-[20px] font-bold tracking-tight leading-tight mt-0.5">
            Ripat Al-Nalarka
          </h1>
        </div>
      </div>

      {/* Right: Book Switcher + Action Pills + Avatar */}
      <div className="flex items-center gap-2.5">
        <div className="segment-pill" data-active={state.segment} role="tablist" aria-label="Pilih Buku Keuangan">
          <div className="segment-indicator" />
          <button
            type="button"
            onClick={() => setSegment('pribadi')}
            className={`segment-btn ${state.segment === 'pribadi' ? 'active' : ''}`}
          >
            Pribadi
          </button>
          <button
            type="button"
            onClick={() => setSegment('bisnis')}
            className={`segment-btn ${state.segment === 'bisnis' ? 'active' : ''}`}
          >
            Bisnis
          </button>
        </div>

        <button
          type="button"
          onClick={() => openModal({ type: 'wa-hook', initialMode: 'chat' })}
          className="glass-icon-btn h-9 px-3.5 rounded-full flex items-center gap-1.5 text-[11.5px] font-bold"
          style={{ color: 'var(--accent-specular)' }}
          title="Buka AI & WA Hook"
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2L14.3 9.7L22 12L14.3 14.3L12 22L9.7 14.3L2 12L9.7 9.7L12 2Z" />
          </svg>
          <span>WA Hook</span>
        </button>

        <button
          type="button"
          onClick={togglePrivacy}
          className="glass-icon-btn w-9 h-9 rounded-full flex items-center justify-center"
          title="Mode Privasi Saldo"
        >
          {state.privacy ? (
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
              <line x1="1" y1="1" x2="23" y2="23" />
            </svg>
          ) : (
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
              <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          )}
        </button>

        <button
          type="button"
          onClick={toggleTheme}
          className="glass-icon-btn w-9 h-9 rounded-full flex items-center justify-center"
          title={state.theme === 'dark' ? 'Switch ke Light Mode' : 'Switch ke Dark Mode'}
        >
          {state.theme === 'dark' ? (
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2" /><path d="M12 20v2" /><path d="m4.93 4.93 1.41 1.41" /><path d="m17.66 17.66 1.41 1.41" /><path d="M2 12h2" /><path d="M20 12h2" /><path d="m6.34 17.66-1.41 1.41" /><path d="m19.07 4.93-1.41 1.41" />
            </svg>
          ) : (
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
            </svg>
          )}
        </button>

        <div
          className="w-9 h-9 rounded-full flex items-center justify-center text-[11px] font-bold font-display shrink-0"
          style={{
            background: 'var(--avatar-bg)',
            border: '1px solid var(--avatar-border)',
            color: 'var(--avatar-text)',
          }}
        >
          RP
        </div>
      </div>
    </header>
  );
}

export function DesktopIconRail() {
  const { state, setTab, openModal, exportCSV } = useSakuSync();

  return (
    <aside className="hidden md:flex flex-col items-center justify-between w-[58px] shrink-0 sticky top-6 h-[calc(100vh-116px)] min-h-[540px] py-2 z-20">
      {/* Main Nav Rail */}
      <div className="flex flex-col items-center gap-2.5 liquid-card p-2 rounded-full">
        {NAV_ITEMS.map((item) => {
          const active = state.tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              title={item.label}
              className="w-10 h-10 rounded-full flex items-center justify-center transition-all cursor-pointer border-0"
              style={{
                background: active ? 'var(--accent)' : 'transparent',
                color: active ? '#FFFFFF' : 'var(--text-muted)',
                boxShadow: active ? '0 6px 16px rgba(133, 56, 253, 0.42)' : 'none',
              }}
            >
              {item.icon}
            </button>
          );
        })}
      </div>

      {/* Bottom Utility Rail */}
      <div className="flex flex-col items-center gap-2.5 liquid-card p-2 rounded-full">
        <button
          type="button"
          onClick={() => openModal({ type: 'catat' })}
          title="Catat Transaksi Cepat"
          className="w-10 h-10 rounded-full flex items-center justify-center transition cursor-pointer border-0"
          style={{ background: 'var(--glass-pill)', color: 'var(--text-primary)' }}
        >
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round">
            <path d="M12 5v14" /><path d="M5 12h14" />
          </svg>
        </button>

        <button
          type="button"
          onClick={exportCSV}
          title="Ekspor Laporan CSV"
          className="w-10 h-10 rounded-full flex items-center justify-center transition cursor-pointer border-0"
          style={{ background: 'transparent', color: 'var(--text-muted)' }}
        >
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" x2="12" y1="15" y2="3" />
          </svg>
        </button>
      </div>
    </aside>
  );
}

export function MobileHeader() {
  const { state, setSegment, togglePrivacy, toggleTheme } = useSakuSync();

  return (
    <header className="md:hidden sticky top-0 z-30 liquid-header px-4 pt-3.5 pb-3">
      <div className="flex items-center justify-between gap-2 max-w-[680px] mx-auto">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className="w-9 h-9 rounded-[12px] flex items-center justify-center text-[11px] font-bold font-display shrink-0"
            style={{
              background: 'var(--avatar-bg)',
              border: '1px solid var(--avatar-border)',
              color: 'var(--avatar-text)',
            }}
          >
            RP
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-medium leading-none mb-1" style={{ color: 'var(--text-muted)' }}>
              Selamat pagi,
            </p>
            <h1 className="font-display text-[15px] font-bold tracking-tight leading-none truncate">
              Ripat
            </h1>
          </div>
        </div>

        <div className="segment-pill" data-active={state.segment} role="tablist" aria-label="Pilih Buku Keuangan">
          <div className="segment-indicator" />
          <button
            type="button"
            onClick={() => setSegment('pribadi')}
            className={`segment-btn ${state.segment === 'pribadi' ? 'active' : ''}`}
          >
            Pribadi
          </button>
          <button
            type="button"
            onClick={() => setSegment('bisnis')}
            className={`segment-btn ${state.segment === 'bisnis' ? 'active' : ''}`}
          >
            Bisnis
          </button>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={togglePrivacy}
            className="glass-icon-btn w-8 h-8 rounded-full flex items-center justify-center"
            aria-label="Mode Privasi"
          >
            {state.privacy ? (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                <line x1="1" y1="1" x2="23" y2="23" />
              </svg>
            ) : (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            )}
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            className="glass-icon-btn w-8 h-8 rounded-full flex items-center justify-center"
            aria-label="Ubah Tema"
          >
            {state.theme === 'dark' ? (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2" /><path d="M12 20v2" /><path d="m4.93 4.93 1.41 1.41" /><path d="m17.66 17.66 1.41 1.41" /><path d="M2 12h2" /><path d="M20 12h2" /><path d="m6.34 17.66-1.41 1.41" /><path d="m19.07 4.93-1.41 1.41" />
              </svg>
            ) : (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
              </svg>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}

export function MobileFloatingDock() {
  const { state, setTab, openModal } = useSakuSync();

  return (
    <div className="dock-wrapper md:hidden">
      <nav className="dock-capsule" aria-label="Navigasi Utama">
        {NAV_ITEMS.slice(0, 2).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`dock-tab ${state.tab === item.id ? 'active' : ''}`}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}

        <div className="flex items-center justify-center">
          <button
            type="button"
            onClick={() => openModal({ type: 'wa-hook', initialMode: 'chat' })}
            className="dock-orb"
            aria-label="Asisten AI SakuSync"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2L14.3 9.7L22 12L14.3 14.3L12 22L9.7 14.3L2 12L9.7 9.7L12 2Z" />
            </svg>
          </button>
        </div>

        {NAV_ITEMS.slice(2).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`dock-tab ${state.tab === item.id ? 'active' : ''}`}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}

export function ToastBanner() {
  const { toast } = useSakuSync();
  return (
    <div className={`toast-pill ${toast.visible ? 'show' : ''}`} role="status" aria-live="polite">
      <span className="w-2 h-2 rounded-full shrink-0" style={{ background: toast.color }} />
      <span>{toast.message}</span>
    </div>
  );
}
