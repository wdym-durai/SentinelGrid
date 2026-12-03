/**
 * IncidentCard — a single row in the incident feed list.
 * Shows title, severity badge, status, location, and timestamp.
 * Highlights when selected.
 */

import React from 'react';

// Left-border color per severity
const SEVERITY_BORDER = {
  CRITICAL: 'border-l-4 border-l-red-600',
  HIGH:     'border-l-4 border-l-red-500',
  MEDIUM:   'border-l-4 border-l-amber-500',
  LOW:      'border-l-4 border-l-blue-500',
};

// Inline severity badge
const SEVERITY_BADGE = {
  CRITICAL: 'bg-red-900 text-red-300 border-red-700',
  HIGH:     'bg-red-900 text-red-300 border-red-700',
  MEDIUM:   'bg-yellow-900 text-yellow-300 border-yellow-700',
  LOW:      'bg-blue-900 text-blue-300 border-blue-700',
};

const STATUS_STYLES = {
  OPEN:      'text-red-400',
  VERIFIED:  'text-green-400',
  DISMISSED: 'text-gray-400',
};

const STATUS_ICONS = {
  OPEN:      '🔴',
  VERIFIED:  '✅',
  DISMISSED: '⚫',
};

function formatTime(isoString) {
  return new Date(isoString).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export default function IncidentCard({ incident, isSelected, onSelect }) {
  const severityBorder = SEVERITY_BORDER[incident.severity] || SEVERITY_BORDER.LOW;
  const severityBadge  = SEVERITY_BADGE[incident.severity]  || SEVERITY_BADGE.LOW;
  const statusClass    = STATUS_STYLES[incident.status]     || STATUS_STYLES.OPEN;
  const statusIcon     = STATUS_ICONS[incident.status]      || '🔴';

  const isRing = incident.source === 'ring';

  return (
    <button
      onClick={() => onSelect(incident)}
      className={`
        w-full text-left px-3 py-2.5 rounded-lg border transition-all duration-150
        ${severityBorder}
        ${isSelected
          ? 'bg-blue-950 border-blue-600 shadow-lg shadow-blue-900/30'
          : 'bg-sg-panel border-sg-border hover:border-gray-500 hover:bg-gray-800/60'}
      `}
    >
      {/* Top row: title + severity badge */}
      <div className="flex items-start justify-between gap-2 mb-1">
        <span className="font-semibold text-sm text-white leading-tight flex-1">
          {incident.title}
        </span>
        <span className={`text-xs px-1.5 py-0.5 rounded border font-mono flex-shrink-0 ${severityBadge}`}>
          {incident.severity}
        </span>
      </div>

      {/* Location */}
      <p className="text-xs text-gray-400 truncate mb-1.5">
        📍 {incident.location?.label || 'Unknown location'}
      </p>

      {/* Bottom row: status + source tag + time */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className={`text-xs font-medium ${statusClass}`}>
            {statusIcon} {incident.status}
          </span>
          {/* Source badge */}
          {isRing ? (
            <span className="text-xs bg-blue-950 text-blue-300 border border-blue-700 px-1.5 py-0.5 rounded font-mono">
              RING
            </span>
          ) : (
            <span className="text-xs bg-gray-800 text-gray-500 border border-gray-700 px-1.5 py-0.5 rounded font-mono">
              SIM
            </span>
          )}
        </div>
        <span className="text-xs text-gray-500 font-mono flex-shrink-0">
          {formatTime(incident.createdAt)}
        </span>
      </div>
    </button>
  );
}
