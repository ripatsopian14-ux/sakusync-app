import { SakuSyncProvider, useSakuSync } from './context/SakuSyncContext';
import { DesktopIconRail, DesktopTopBar, MobileFloatingDock, MobileHeader, ToastBanner } from './components/NavigationShell';
import { HomeView } from './views/HomeView';
import { StatistikView } from './views/StatistikView';
import { VaultsView } from './views/VaultsView';
import { AkunView } from './views/AkunView';
import { ModalHost } from './components/ModalHost';

function SakuSyncWorkspace() {
  const { state } = useSakuSync();

  return (
    <div className="min-h-screen w-full relative overflow-x-hidden">
      {/* Ambient Refractive Orbs behind Liquid Glass */}
      <div className="ambient-canvas" aria-hidden="true">
        <div className="ambient-orb orb-top" />
        <div className="ambient-orb orb-mid" />
        <div className="ambient-orb orb-low" />
      </div>

      <ToastBanner />

      {/* Mobile Header */}
      <MobileHeader />

      {/* Desktop Top Bar + Slim Icon Rail + 3-Column Bento Stage */}
      <div className="relative z-10 w-full max-w-[480px] sm:max-w-[680px] md:max-w-[1380px] mx-auto px-4 pt-3 pb-28 md:py-4 md:px-6">
        <DesktopTopBar />

        <div className="flex flex-col md:flex-row gap-4 lg:gap-5 items-start">
          <DesktopIconRail />

          <main className="w-full flex-1 min-w-0">
            {state.tab === 'home' && <HomeView />}
            {state.tab === 'statistik' && <StatistikView />}
            {state.tab === 'vaults' && <VaultsView />}
            {state.tab === 'akun' && <AkunView />}
          </main>
        </div>
      </div>

      {/* Mobile Floating Glass Capsule Dock */}
      <MobileFloatingDock />

      {/* Responsive Modals (Bottom Sheet on Mobile, Centered Glass Dialog on Desktop) */}
      <ModalHost />
    </div>
  );
}

export default function App() {
  return (
    <SakuSyncProvider>
      <SakuSyncWorkspace />
    </SakuSyncProvider>
  );
}
