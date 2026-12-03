/**
 * SentinelGrid — Root Application
 *
 * Orchestrates sidebar navigation, top header, page routing,
 * shared incident state, command palette, and toast notifications.
 *
 * All existing backend routes and Ring integration are preserved.
 * Local Mock Mode is fully functional without any external services.
 */

import React, { useEffect, useState } from 'react';
import './index.css';

import Sidebar         from './components/Sidebar';
import TopHeader       from './components/TopHeader';
import CommandPalette  from './components/CommandPalette';
import ToastContainer  from './components/ui/ToastContainer';

import OverviewPage    from './pages/OverviewPage';
import IncidentsPage   from './pages/IncidentsPage';
import SimulatorPage   from './pages/SimulatorPage';
import MonitorPage     from './pages/MonitorPage';
import AnalyticsPage   from './pages/AnalyticsPage';
import EvidencePage    from './pages/EvidencePage';
import HealthPage      from './pages/HealthPage';

import { useAppState, INCIDENT_TYPES } from './state/useAppState';

export default function App() {
  const [page, setPage]           = useState('overview');
  const [paletteOpen, setPaletteOpen] = useState(false);

  const {
    incidents, loading,
    logs, addLog,
    toasts, addToast, dismissToast,
    backendMode, setBackendMode,
    demoRunning,
    fetchIncidents, fetchHealth,
    createIncident, updateIncident,
    startDemo, stopDemo, resetDemo,
  } = useAppState();

  // ── Boot ──────────────────────────────────────────────────────────────────
  useEffect(() => {
    fetchHealth();
    fetchIncidents();
    const id = setInterval(fetchIncidents, 10_000);
    return () => clearInterval(id);
  }, [fetchHealth, fetchIncidents]);

  // ── Keyboard shortcut for command palette ─────────────────────────────────
  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setPaletteOpen(o => !o);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const openCount = incidents.filter(i => i.status === 'OPEN').length;

  // ── Page renderer ─────────────────────────────────────────────────────────
  const renderPage = () => {
    switch (page) {
      case 'overview':
        return (
          <OverviewPage
            incidents={incidents}
            loading={loading}
            onNavigate={setPage}
            onStartDemo={startDemo}
            demoRunning={demoRunning}
          />
        );
      case 'incidents':
        return (
          <IncidentsPage
            incidents={incidents}
            loading={loading}
            onUpdate={updateIncident}
          />
        );
      case 'simulator':
        return (
          <SimulatorPage
            onCreateIncident={createIncident}
            onResetDemo={resetDemo}
            demoRunning={demoRunning}
          />
        );
      case 'monitor':
        return <MonitorPage incidents={incidents} />;
      case 'analytics':
        return <AnalyticsPage incidents={incidents} />;
      case 'evidence':
        return <EvidencePage incidents={incidents} />;
      case 'health':
        return <HealthPage backendMode={backendMode} />;
      default:
        return (
          <div className="p-8 text-sg-muted text-sm">Page not found.</div>
        );
    }
  };

  return (
    <div className="flex h-screen bg-sg-dark text-sg-text overflow-hidden">

      {/* ── Sidebar ── */}
      <Sidebar activePage={page} onNavigate={setPage} />

      {/* ── Main area ── */}
      <div className="flex-1 flex flex-col min-w-0">

        {/* Top header */}
        <TopHeader
          activePage={page}
          backendMode={backendMode}
          onOpenPalette={() => setPaletteOpen(true)}
          openCount={openCount}
        />

        {/* Disclaimer banner */}
        <div className="bg-amber-950/60 border-b border-amber-900/60 px-5 py-1.5 text-xs text-amber-400/80 text-center flex-shrink-0">
          ⚠ Flags <strong>potentially concerning events</strong> for human verification only.
          Does <strong>not</strong> automatically determine criminal activity or dispatch emergency services.
        </div>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          {renderPage()}
        </main>
      </div>

      {/* ── Command Palette ── */}
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onNavigate={setPage}
        onDemo={startDemo}
        onSimulate={() => createIncident(INCIDENT_TYPES[0])}
        incidents={incidents}
      />

      {/* ── Toast notifications ── */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
