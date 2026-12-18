import React from 'react';

const Textarea = ({
  label,
  name,
  value,
  onChange,
  placeholder,
  error,
  required = false,
  rows = 4,
  className = '',
  ...props
}) => {
  return (
    <div className={`w-full ${className}`}>
      {label && (
        <label className="block text-xs font-semibold uppercase tracking-wider text-amber-200/80 mb-1.5">
          {label} {required && <span className="text-rose-400">*</span>}
        </label>
      )}
      <textarea
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        rows={rows}
        className={`w-full bg-emerald-950/75 border ${
          error ? 'border-rose-500 focus:ring-rose-500' : 'border-amber-400/25 focus:ring-amber-400'
        } text-ivory-100 placeholder-emerald-300/40 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:border-transparent transition-all duration-200 resize-none`}
        {...props}
      />
      {error && <span className="text-xs text-rose-400 mt-1 block">{error}</span>}
    </div>
  );
};

export default Textarea;
