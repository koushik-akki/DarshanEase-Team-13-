import React from 'react';

const Loader = ({ size = 'md', label = '' }) => {
  const sizeClasses = {
    sm: 'h-6 w-6 border-2',
    md: 'h-10 w-10 border-4',
    lg: 'h-14 w-14 border-4',
  };

  return (
    <div className="flex flex-col justify-center items-center gap-3 py-6">
      <div
        className={`${sizeClasses[size]} animate-spin rounded-full border-amber-400 border-t-transparent shadow-lg shadow-amber-400/20`}
      ></div>
      {label && <p className="text-xs text-amber-200/80 tracking-wider uppercase">{label}</p>}
    </div>
  );
};

export default Loader;
