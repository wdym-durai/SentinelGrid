/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Core surfaces
        'sg-bg':       '#080c18',   // deepest background
        'sg-dark':     '#0d1117',   // page background
        'sg-panel':    '#111827',   // card / panel surface
        'sg-elevated': '#161f2e',   // elevated panel
        'sg-hover':    '#1a2234',   // hover state
        // Borders
        'sg-border':   '#1e2a3a',   // default border
        'sg-border-2': '#243040',   // stronger border
        // Text
        'sg-text':     '#e2e8f0',   // primary text
        'sg-muted':    '#64748b',   // muted text
        'sg-subtle':   '#334155',   // very subtle
        // Accent — electric cyan
        'sg-accent':   '#06b6d4',   // cyan-500
        'sg-accent-dim':'#0e7490',  // cyan-700
        // Severity
        'sg-critical': '#ef4444',   // red-500
        'sg-high':     '#f97316',   // orange-500
        'sg-medium':   '#f59e0b',   // amber-500
        'sg-low':      '#3b82f6',   // blue-500
        // Status
        'sg-verified': '#10b981',   // emerald-500
        'sg-open':     '#f97316',   // orange-500
        'sg-dismissed':'#64748b',   // slate-500
        'sg-review':   '#8b5cf6',   // violet-500
        // Ring brand
        'ring-brand':  '#1a73e8',   // Ring-ish blue
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      boxShadow: {
        'glow-cyan':  '0 0 20px rgba(6,182,212,0.15)',
        'glow-red':   '0 0 20px rgba(239,68,68,0.15)',
        'glow-green': '0 0 20px rgba(16,185,129,0.15)',
        'panel':      '0 1px 3px rgba(0,0,0,0.4), 0 1px 2px rgba(0,0,0,0.3)',
        'card':       '0 4px 6px rgba(0,0,0,0.3)',
        'elevated':   '0 10px 15px rgba(0,0,0,0.4)',
      },
      animation: {
        'pulse-slow':  'pulse 3s cubic-bezier(0.4,0,0.6,1) infinite',
        'fade-in':     'fadeIn 0.2s ease-out',
        'slide-in':    'slideIn 0.2s ease-out',
        'slide-up':    'slideUp 0.25s ease-out',
      },
      keyframes: {
        fadeIn:  { from: { opacity: '0' }, to: { opacity: '1' } },
        slideIn: { from: { opacity: '0', transform: 'translateX(-8px)' }, to: { opacity: '1', transform: 'translateX(0)' } },
        slideUp: { from: { opacity: '0', transform: 'translateY(8px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
      },
    },
  },
  plugins: [],
};
