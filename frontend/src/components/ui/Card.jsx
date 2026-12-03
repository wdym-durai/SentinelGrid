import React from 'react';

export function Card({ className = '', children, ...props }) {
  return (
    <div
      className={`bg-sg-panel border border-sg-border rounded-xl shadow-panel ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ className = '', children }) {
  return (
    <div className={`flex items-center justify-between px-4 py-3 border-b border-sg-border ${className}`}>
      {children}
    </div>
  );
}

export function CardTitle({ className = '', children }) {
  return (
    <h3 className={`text-xs font-semibold uppercase tracking-widest text-sg-muted ${className}`}>
      {children}
    </h3>
  );
}

export function CardBody({ className = '', children }) {
  return (
    <div className={`p-4 ${className}`}>
      {children}
    </div>
  );
}
