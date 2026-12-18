import React from 'react';

const Badge = ({ children, variant = 'info', className = '' }) => {
  const variants = {
    primary: 'bg-amber-400/15 text-amber-300 border border-amber-400/30',
    secondary: 'bg-emerald-950/60 text-ivory-200 border border-emerald-700/50',
    success: 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/30',
    danger: 'bg-rose-500/15 text-rose-300 border border-rose-400/30',
    warning: 'bg-amber-500/15 text-amber-200 border border-amber-500/35',
    info: 'bg-teal-500/15 text-teal-200 border border-teal-400/30',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold tracking-wide ${variants[variant] || variants.info} ${className}`}
    >
      {children}
    </span>
  );
};

export default Badge;
