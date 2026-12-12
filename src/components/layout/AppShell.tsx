import React, { useState } from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { CommandPalette } from '../common/CommandPalette';
import { GlobalSearchModal } from '../common/GlobalSearchModal';
import { useApp } from '../../context/AppContext';

interface AppShellProps {
  currentRoute: string;
  onNavigate: (route: string) => void;
  onInspectTx?: (txHash: string) => void;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  currentRoute,
  onNavigate,
  onInspectTx,
  children,
}) => {
  const { isCommandPaletteOpen, setIsCommandPaletteOpen } = useApp();
  const [isGlobalSearchOpen, setIsGlobalSearchOpen] = useState(false);

  return (
    <div className="flex h-screen bg-[#070a0f] text-slate-100 overflow-hidden font-sans">
      {/* Left Sidebar Shell */}
      <Sidebar currentRoute={currentRoute} onNavigate={onNavigate} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header
          currentRoute={currentRoute}
          onNavigate={onNavigate}
          onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
          onOpenGlobalSearch={() => setIsGlobalSearchOpen(true)}
        />

        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>

      {/* Grouped Global Search Modal */}
      <GlobalSearchModal
        isOpen={isGlobalSearchOpen}
        onClose={() => setIsGlobalSearchOpen(false)}
        onNavigate={onNavigate}
        onInspectTx={onInspectTx}
      />

      {/* Cmd + K Command Palette */}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        onNavigate={onNavigate}
        onAction={(action) => {
          if (action === 'OPEN_PALETTE') setIsCommandPaletteOpen(true);
        }}
      />
    </div>
  );
};
