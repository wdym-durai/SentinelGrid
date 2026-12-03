/**
 * ActivityLog — timestamped log of incident lifecycle events.
 *
 * Receives a `logs` array from App.jsx (no backend calls, no AWS).
 * Each log entry shape:
 *   { id, type, message, incidentTitle, timestamp }
 *   type: 'created' | 'verified' | 'dismissed'
 */

import React from 'react';

const TYPE_STYLES = {
  created:   {
    icon: (
      <span className="w-5 h-5 flex items-center justify-center rounded-full bg-blue-950 border border-blue-700 text-blue-400 text-xs flex-shrink-0">
        +
      </span>
    ),
    labelColor: 'text-blue-400',
    label: 'NEW',
  },
  verified:  {
    icon: (
      <span className="w-5 h-5 flex items-center justify-center rounded-full bg-green-950 border border-green-700 text-green-400 text-xs flex-shrink-0">
        ✓
      </span>
    ),
    labelColor: 'text-green-400',
    label: 'VERIFIED',
  },
  dismissed: {
    icon: (
      <span className="w-5 h-5 flex items-center justify-center rounded-full bg-gray-800 border border-gray-600 text-gray-400 text-xs flex-shrink-0">
        ✕
      </span>
    ),
    labelColor: 'text-gray-400',
    label: 'DISMISSED',
  },
  preloaded: {
    icon: (
      <span className="w-5 h-5 flex items-center justify-center rounded-full bg-gray-800 border border-gray-700 text-gray-500 text-xs flex-shrink-0">
        ·
      </span>
    ),
    labelColor: 'text-gray-500',
    label: 'PRE-EXISTING',
  },
};

function formatTime(isoString) {
  return new Date(isoString).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export default function ActivityLog({ logs }) {
  return (
    <div className="bg-sg-panel border border-sg-border rounded-lg flex flex-col" style={{ maxHeight: '260px' }}>

      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-sg-border flex-shrink-0">
        <h2 className="text-xs font-semibold text-gray-300 uppercase tracking-wider">
          Activity Log
        </h2>
        <span className="text-xs text-gray-500 font-mono bg-sg-dark px-2 py-0.5 rounded">
          {logs.length} events
        </span>
      </div>

      {/* Log entries */}
      <div className="overflow-y-auto flex-1 px-2 py-1">
        {logs.length === 0 ? (
          <div className="flex items-center justify-center py-6 text-gray-600 text-xs">
            No activity yet
          </div>
        ) : (
          // Newest first
          [...logs].reverse().map((entry) => {
            const style = TYPE_STYLES[entry.type] || TYPE_STYLES.created;
            return (
              <div
                key={entry.id}
                className="flex items-center gap-2.5 px-2 py-1.5 rounded hover:bg-sg-dark transition-colors"
              >
                {/* Icon */}
                {style.icon}

                {/* Label */}
                <span className={`text-xs font-mono font-semibold flex-shrink-0 w-20 ${style.labelColor}`}>
                  {style.label}
                </span>

                {/* Incident title */}
                <span className="text-xs text-gray-300 flex-1 truncate">
                  {entry.incidentTitle}
                </span>

                {/* Operator (if any) */}
                {entry.operator && (
                  <span className="text-xs text-gray-500 flex-shrink-0 hidden sm:inline">
                    {entry.operator}
                  </span>
                )}

                {/* Timestamp */}
                <span className="text-xs text-gray-600 flex-shrink-0 font-mono">
                  {formatTime(entry.timestamp)}
                </span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
