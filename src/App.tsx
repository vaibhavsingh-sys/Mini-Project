import React, { useState, useEffect } from 'react';
import { useApp } from './context/AppContext';
import { AppShell } from './components/layout/AppShell';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { CasesPage } from './pages/CasesPage';
import { CaseDetailPage } from './pages/CaseDetailPage';
import { EvidencePage } from './pages/EvidencePage';
import { EvidenceDetailPage } from './pages/EvidenceDetailPage';
import { VerificationPage } from './pages/VerificationPage';
import { BlockchainPage } from './pages/BlockchainPage';
import { AuditLogPage } from './pages/AuditLogPage';
import { ReportsPage } from './pages/ReportsPage';
import { UsersPage } from './pages/UsersPage';
import { SystemHealthPage } from './pages/SystemHealthPage';
import { SettingsPage } from './pages/SettingsPage';
import { UploadWizard } from './components/evidence/UploadWizard';

export function App() {
  const { isAuthenticated, currentUser } = useApp();

  // Router state
  const [currentRoute, setCurrentRoute] = useState<string>(() => {
    const path = window.location.pathname;
    if (path && path !== '/' && path !== '') return path;
    return '/dashboard';
  });

  const [activeTxHash, setActiveTxHash] = useState<string | null>(null);
  const [isGlobalUploadOpen, setIsGlobalUploadOpen] = useState(false);
  const [isCreateCaseOpen, setIsCreateCaseOpen] = useState(false);

  // Sync with browser history
  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname;
      setCurrentRoute(path && path !== '/' ? path : '/dashboard');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (route: string) => {
    if (route === '/evidence/upload') {
      setIsGlobalUploadOpen(true);
      return;
    }
    if (route === '/cases?create=true') {
      setIsCreateCaseOpen(true);
      setCurrentRoute('/cases');
      window.history.pushState(null, '', '/cases');
      return;
    }

    setCurrentRoute(route);
    window.history.pushState(null, '', route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleInspectTx = (txHash: string) => {
    setActiveTxHash(txHash);
    navigate('/blockchain');
  };

  // If not authenticated, render login page
  if (!isAuthenticated) {
    return <LoginPage onSuccess={() => navigate('/dashboard')} />;
  }

  // Route matching
  const renderView = () => {
    // 1. Cases routes
    if (currentRoute === '/cases') {
      return (
        <CasesPage
          onNavigate={navigate}
          openCreateModal={isCreateCaseOpen}
        />
      );
    }
    if (currentRoute.startsWith('/cases/')) {
      const caseId = currentRoute.replace('/cases/', '');
      return (
        <CaseDetailPage
          caseId={caseId}
          onNavigate={navigate}
          onInspectTx={handleInspectTx}
        />
      );
    }

    // 2. Evidence routes
    if (currentRoute === '/evidence') {
      return (
        <EvidencePage
          onNavigate={navigate}
          onInspectTx={handleInspectTx}
        />
      );
    }
    if (currentRoute.startsWith('/evidence/')) {
      const evidenceId = currentRoute.replace('/evidence/', '');
      return (
        <EvidenceDetailPage
          evidenceId={evidenceId}
          onNavigate={navigate}
          onInspectTx={handleInspectTx}
        />
      );
    }

    // 3. Verification
    if (currentRoute === '/verification') {
      return (
        <VerificationPage
          onNavigate={navigate}
          onInspectTx={handleInspectTx}
        />
      );
    }

    // 4. Audit Log
    if (currentRoute === '/audit-log') {
      return (
        <AuditLogPage
          onNavigate={navigate}
          onInspectTx={handleInspectTx}
        />
      );
    }

    // 5. Blockchain
    if (currentRoute === '/blockchain') {
      return (
        <BlockchainPage
          onNavigate={navigate}
          selectedTxHash={activeTxHash}
          onClearSelectedTx={() => setActiveTxHash(null)}
        />
      );
    }

    // 6. Reports
    if (currentRoute === '/reports') {
      return <ReportsPage onNavigate={navigate} />;
    }

    // 7. Admin routes
    if (currentRoute === '/users') {
      return <UsersPage onNavigate={navigate} />;
    }
    if (currentRoute === '/system-health') {
      return <SystemHealthPage onNavigate={navigate} />;
    }

    // 8. Settings
    if (currentRoute === '/settings') {
      return <SettingsPage onNavigate={navigate} />;
    }

    // Default: Dashboard
    return (
      <DashboardPage
        onNavigate={navigate}
        onOpenCreateCase={() => {
          setIsCreateCaseOpen(true);
          navigate('/cases');
        }}
        onOpenUploadWizard={() => setIsGlobalUploadOpen(true)}
      />
    );
  };

  return (
    <AppShell currentRoute={currentRoute} onNavigate={navigate} onInspectTx={handleInspectTx}>
      {renderView()}

      {/* Global Upload Wizard Modal */}
      {isGlobalUploadOpen && (
        <UploadWizard
          onClose={() => setIsGlobalUploadOpen(false)}
          onSuccess={(newEvd) => {
            setIsGlobalUploadOpen(false);
            navigate(`/evidence/${newEvd.id}`);
          }}
          onInspectTx={handleInspectTx}
        />
      )}
    </AppShell>
  );
}
export default App;
