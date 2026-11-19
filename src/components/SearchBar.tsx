import React from 'react';

type SearchBarProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
};

export default function SearchBar({ value, onChange, placeholder }: SearchBarProps) {
  return (
    <div className="group relative flex-1">
      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
        <svg
          className="h-5 w-5 text-brand-text-ternary group-hover:text-brand-text-accent-hover group-focus-within:text-brand-text-accent"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
      </div>
      <input
        type="text"
        name="search"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="no-hover-scale w-full pl-10 pr-4 py-3 text-brand-text-primary bg-brand-bg-secondary hover:bg-brand-bg-ternary border border-brand-border-primary rounded-xl focus:ring-2 focus:ring-brand-border-accent outline-none"
      />
    </div>
  );
}
