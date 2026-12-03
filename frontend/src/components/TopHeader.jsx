import React, { useState, useEffect } from 'react';
import Icon from './ui/Icons';
import Button from './ui/Button';

const PAGE_TITLES = {
  overview:  'Overview',
  monitor:   'Live Monitor',
  incidents: 'Incident Center',
  simulator: 'Activity Simulator',
  analytics: 'Analytics',
  evidence:  'Evidence Vault',
  health:    'System Health',
};

function Clock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="text-xs font-mono text-sg-muted tabular-nums">
      {now.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
      {' · '}
      {now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
    </span>
  );
}

export default function TopHeader({ activePage, backendMode, onSearch, onOpenPalette, openCount = 0 }) {
  return (
    <header className="h-[60px] bg-sg-panel border-b border-sg-border flex items-center gap-4 px-5 flex-shrink-0">

      {/* Page title */}
      <div className="flex items-center gap-2 flex-1 min-w-0">
        <h1 className="text-sm font-semibold text-sg-text truncate">
          {PAGE_TITLES[activePage] ?? activePage}
        </h1>
        <span className="text-sg-border-2">·</span>
        <span className="text-xs text-sg-muted hidden sm:inline">AI Safety Operations</span>
      </div>

      {/* Search trigger */}
      <button
        onClick={onOpenPalette}
        className="hidden md:flex items-center gap-2 bg-sg-dark border border-sg-border rounded-lg px-3 py-1.5 text-xs text-sg-muted hover:border-sg-border-2 hover:text-sg-text transition-colors w-44"
      >
        <Icon name="search" className="w-3.5 h-3.5" />
        <span className="flex-1 text-left">Search...</span>
        <kbd className="text-sg-subtle text-xs">⌘K</kbd>
      </button>

      {/* Clock */}
      <Clock />

      {/* LIVE dot */}
      <div className="flex items-center gap-1.5">
        <span className="live-dot w-2 h-2 rounded-full bg-red-500 inline-block" />
        <span className="text-xs font-semibold text-red-400 uppercase tracking-widest">Live</span>
      </div>

      {/* Alerts badge */}
      {openCount > 0 && (
        <button className="relative text-sg-muted hover:text-sg-text transition-colors">
          <Icon name="bell" className="w-4 h-4" />
          <span className="absolute -top-1 -right-1 bg-orange-500 text-white text-xs w-4 h-4 rounded-full flex items-center justify-center font-bold">
            {openCount > 9 ? '9+' : openCount}
          </span>
        </button>
      )}

      {/* Mode badge */}
      <span className="hidden sm:inline text-xs font-mono px-2 py-1 rounded border border-sg-border bg-sg-dark text-sg-muted">
        {backendMode === 'connecting...' ? 'CONNECTING' : backendMode.toUpperCase()}
      </span>

      {/* Prototype badge */}
      <span className="text-xs font-mono px-2 py-1 rounded border border-yellow-800 bg-yellow-950 text-yellow-400">
        PROTOTYPE
      </span>

      {/* Operator */}
      <button className="text-sg-muted hover:text-sg-text transition-colors">
        <Icon name="user" className="w-4 h-4" />
      </button>
    </header>
  );
}
