import React from 'react';

const VARIANTS = {
  primary:   'bg-cyan-600 hover:bg-cyan-500 text-white border-transparent shadow-glow-cyan',
  secondary: 'bg-sg-elevated hover:bg-sg-hover text-sg-text border-sg-border-2',
  danger:    'bg-red-700 hover:bg-red-600 text-white border-transparent',
  success:   'bg-emerald-700 hover:bg-emerald-600 text-white border-transparent',
  ghost:     'bg-transparent hover:bg-sg-hover text-sg-muted border-transparent',
  demo:      'bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white border-transparent shadow-glow-cyan',
};

const SIZES = {
  xs: 'px-2.5 py-1 text-xs',
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2 text-sm',
  lg: 'px-5 py-2.5 text-sm font-semibold',
};

export default function Button({
  variant = 'secondary',
  size = 'md',
  disabled = false,
  loading = false,
  className = '',
  children,
  ...props
}) {
  const v = VARIANTS[variant] ?? VARIANTS.secondary;
  const s = SIZES[size] ?? SIZES.md;
  return (
    <button
      disabled={disabled || loading}
      className={`
        inline-flex items-center justify-center gap-2 rounded-lg border
        font-medium transition-all duration-150 cursor-pointer
        disabled:opacity-40 disabled:cursor-not-allowed
        focus:outline-none focus:ring-2 focus:ring-cyan-500/40
        ${v} ${s} ${className}
      `}
      {...props}
    >
      {loading && (
        <svg className="animate-spin w-3.5 h-3.5" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
        </svg>
      )}
      {children}
    </button>
  );
}
