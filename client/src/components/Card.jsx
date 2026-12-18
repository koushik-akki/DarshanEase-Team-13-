import React from 'react';

const Card = ({ children, className = '', title, subtitle, footer }) => {
  return (
    <div className={`glass rounded-2xl overflow-hidden transition-all duration-300 ${className}`}>
      {(title || subtitle) && (
        <div className="border-b border-amber-400/15 p-5 bg-emerald-950/40">
          {title && <h3 className="text-lg font-display font-bold text-amber-100">{title}</h3>}
          {subtitle && <p className="text-sm text-emerald-200/75 mt-1">{subtitle}</p>}
        </div>
      )}
      <div className="p-6">{children}</div>
      {footer && (
        <div className="border-t border-amber-400/15 px-6 py-4 bg-emerald-950/40">
          {footer}
        </div>
      )}
    </div>
  );
};

export default Card;
