import React from 'react';

const VARIANTS = {
  critical:  'bg-red-950   text-red-400   border-red-800   border-l-red-500',
  high:      'bg-orange-950 text-orange-400 border-orange-800 border-l-orange-500',
  medium:    'bg-amber-950  text-amber-400  border-amber-800  border-l-amber-500',
  low:       'bg-blue-950   text-blue-400   border-blue-800   border-l-blue-500',
  open:      'bg-orange-950 text-orange-400 border-orange-800',
  verified:  'bg-emerald-950 text-emerald-400 border-emerald-800',
  dismissed: 'bg-slate-800  text-slate-400  border-slate-700',
  review:    'bg-violet-950 text-violet-400 border-violet-800',
  ring:      'bg-blue-950   text-blue-300   border-blue-700',
  sim:       'bg-slate-800  text-slate-500  border-slate-700',
  demo:      'bg-cyan-950   text-cyan-400   border-cyan-800',
  mock:      'bg-yellow-950 text-yellow-400 border-yellow-800',
};

export default function Badge({ variant = 'low', children, className = '' }) {
  const cls = VARIANTS[variant.toLowerCase()] ?? VARIANTS.low;
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded border text-xs font-mono font-medium ${cls} ${className}`}>
      {children}
    </span>
  );
}
