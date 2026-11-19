import React from 'react';

type FilterButtonProps = {
  isActive: boolean;
  onClick: () => void;
};

export default function FilterButton({ isActive, onClick }: FilterButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`p-3 rounded-xl border transition-colors flex items-center justify-center ${
        isActive
          ? 'bg-brand-bg-accent hover:bg-brand-bg-accent-hover text-brand-text-primary border-brand-border-accent hover:border-brand-border-accent-hover'
          : 'bg-brand-bg-secondary hover:bg-brand-bg-ternary border-brand-border-primary text-brand-text-secondary hover:text-brand-text-accent-hover'
      }`}
    >
      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
        />
      </svg>
    </button>
  );
}
