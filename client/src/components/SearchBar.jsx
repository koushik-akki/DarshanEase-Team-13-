import React from 'react';
import { Search } from 'lucide-react';

const SearchBar = ({
  value,
  onChange,
  placeholder = 'Search...',
  onSearch,
  className = '',
}) => {
  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSearch) onSearch(value);
  };

  return (
    <form onSubmit={handleSubmit} className={`relative flex items-center ${className}`}>
      <div className="absolute left-3.5 pointer-events-none text-amber-300/75">
        <Search size={18} />
      </div>
      <input
        type="text"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full bg-emerald-950/75 border border-amber-400/25 focus:border-transparent focus:ring-2 focus:ring-amber-400 rounded-xl pl-11 pr-4 py-2.5 text-sm text-ivory-100 placeholder-emerald-300/45 focus:outline-none transition-all duration-200"
      />
    </form>
  );
};

export default SearchBar;
