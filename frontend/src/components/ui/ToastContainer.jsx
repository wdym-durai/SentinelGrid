import React from 'react';
import Icon from './Icons';

const TYPE_STYLES = {
  success: 'border-emerald-700 bg-emerald-950 text-emerald-300',
  warning: 'border-amber-700   bg-amber-950   text-amber-300',
  error:   'border-red-700     bg-red-950     text-red-300',
  info:    'border-cyan-800    bg-cyan-950    text-cyan-300',
};
const TYPE_ICONS = {
  success: 'check', warning: 'bolt', error: 'xmark', info: 'info',
};

export default function ToastContainer({ toasts, onDismiss }) {
  if (!toasts.length) return null;
  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 w-80 pointer-events-none">
      {toasts.map(t => (
        <div key={t.id}
          className={`toast-enter flex items-start gap-3 px-4 py-3 rounded-xl border shadow-elevated text-sm pointer-events-auto ${TYPE_STYLES[t.type] ?? TYPE_STYLES.info}`}
        >
          <Icon name={TYPE_ICONS[t.type] ?? 'info'} className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span className="flex-1 leading-snug">{t.message}</span>
          <button onClick={() => onDismiss(t.id)} className="opacity-50 hover:opacity-100 flex-shrink-0">
            <Icon name="xmark" className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
