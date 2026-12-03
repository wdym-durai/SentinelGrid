import React, { useState, useEffect, useRef } from 'react';
import Icon from './ui/Icons';

export default function CommandPalette({ open, onClose, onNavigate, onDemo, onSimulate, incidents }) {
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (open) { setQuery(''); setTimeout(() => inputRef.current?.focus(), 50); }
  }, [open]);

  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); open ? onClose() : null; }
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  if (!open) return null;

  const PAGES = [
    { label: 'Go to Overview',          icon: 'home',      action: () => { onNavigate('overview');  onClose(); } },
    { label: 'Go to Live Monitor',       icon: 'monitor',   action: () => { onNavigate('monitor');   onClose(); } },
    { label: 'Go to Incident Center',    icon: 'incidents', action: () => { onNavigate('incidents'); onClose(); } },
    { label: 'Go to Activity Simulator', icon: 'simulator', action: () => { onNavigate('simulator'); onClose(); } },
    { label: 'Go to Analytics',          icon: 'analytics', action: () => { onNavigate('analytics'); onClose(); } },
    { label: 'Go to Evidence Vault',     icon: 'evidence',  action: () => { onNavigate('evidence');  onClose(); } },
    { label: 'Go to System Health',      icon: 'health',    action: () => { onNavigate('health');    onClose(); } },
    { label: 'Start Demo Story Mode',    icon: 'play',      action: () => { onDemo(); onClose(); } },
    { label: 'Generate Simulated Event', icon: 'bolt',      action: () => { onSimulate(); onClose(); } },
  ];

  const q = query.toLowerCase();
  const matchedPages = PAGES.filter(p => p.label.toLowerCase().includes(q));
  const matchedIncidents = q.length > 1
    ? incidents.filter(i => i.title.toLowerCase().includes(q) || i.id.toLowerCase().includes(q)).slice(0, 4)
    : [];

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 palette-backdrop" onClick={onClose}>
      <div
        className="w-full max-w-lg bg-sg-panel border border-sg-border-2 rounded-2xl shadow-elevated overflow-hidden animate-fade-in"
        onClick={e => e.stopPropagation()}
      >
        {/* Input */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-sg-border">
          <Icon name="search" className="w-4 h-4 text-sg-muted flex-shrink-0" />
          <input
            ref={inputRef}
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search pages, incidents, actions…"
            className="flex-1 bg-transparent text-sg-text text-sm outline-none placeholder-sg-muted"
          />
          <kbd className="text-xs text-sg-subtle border border-sg-border rounded px-1.5 py-0.5">ESC</kbd>
        </div>

        {/* Results */}
        <div className="max-h-72 overflow-y-auto py-2">
          {matchedPages.length > 0 && (
            <>
              <div className="px-4 py-1.5 text-xs text-sg-subtle uppercase tracking-widest">Pages & Actions</div>
              {matchedPages.map(item => (
                <button key={item.label} onClick={item.action}
                  className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-sg-hover text-left transition-colors">
                  <Icon name={item.icon} className="w-4 h-4 text-sg-muted flex-shrink-0" />
                  <span className="text-sm text-sg-text">{item.label}</span>
                </button>
              ))}
            </>
          )}
          {matchedIncidents.length > 0 && (
            <>
              <div className="px-4 py-1.5 mt-1 text-xs text-sg-subtle uppercase tracking-widest border-t border-sg-border">Incidents</div>
              {matchedIncidents.map(inc => (
                <button key={inc.id} onClick={() => { onNavigate('incidents'); onClose(); }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-sg-hover text-left transition-colors">
                  <Icon name="incidents" className="w-4 h-4 text-sg-muted flex-shrink-0" />
                  <span className="text-sm text-sg-text flex-1 truncate">{inc.title}</span>
                  <span className="text-xs text-sg-subtle font-mono">{inc.id.slice(-6)}</span>
                </button>
              ))}
            </>
          )}
          {matchedPages.length === 0 && matchedIncidents.length === 0 && (
            <div className="px-4 py-8 text-center text-sm text-sg-muted">No results for "{query}"</div>
          )}
        </div>
      </div>
    </div>
  );
}
