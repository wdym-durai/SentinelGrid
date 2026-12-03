/**
 * StatsBar — shows a live count of incidents by status
 * Displayed at the top of the dashboard below the header.
 */

import React from 'react';

export default function StatsBar({ incidents }) {
  const open      = incidents.filter((i) => i.status === 'OPEN').length;
  const verified  = incidents.filter((i) => i.status === 'VERIFIED').length;
  const dismissed = incidents.filter((i) => i.status === 'DISMISSED').length;
  const total     = incidents.length;

  const stats = [
    {
      label: 'Open — Awaiting Review',
      value: open,
      valueColor: 'text-red-400',
      labelColor: 'text-red-300',
      bg: 'bg-sg-panel',
      leftBorder: 'border-l-4 border-l-red-500',
    },
    {
      label: 'Verified by Operator',
      value: verified,
      valueColor: 'text-green-400',
      labelColor: 'text-green-300',
      bg: 'bg-sg-panel',
      leftBorder: 'border-l-4 border-l-green-500',
    },
    {
      label: 'Dismissed',
      value: dismissed,
      valueColor: 'text-gray-400',
      labelColor: 'text-gray-400',
      bg: 'bg-sg-panel',
      leftBorder: 'border-l-4 border-l-gray-500',
    },
    {
      label: 'Total Incidents',
      value: total,
      valueColor: 'text-blue-400',
      labelColor: 'text-blue-300',
      bg: 'bg-sg-panel',
      leftBorder: 'border-l-4 border-l-blue-500',
    },
  ];

  return (
    <div className="grid grid-cols-4 gap-3 px-4 py-3 bg-sg-panel border-b border-sg-border">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className={`flex flex-col px-4 py-3 rounded-lg border border-sg-border ${stat.bg} ${stat.leftBorder}`}
        >
          <span className={`text-3xl font-bold leading-none ${stat.valueColor}`}>{stat.value}</span>
          <span className={`text-xs mt-1.5 ${stat.labelColor}`}>{stat.label}</span>
        </div>
      ))}
    </div>
  );
}
