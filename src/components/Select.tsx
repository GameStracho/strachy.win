import React, { useEffect, useRef, useState } from 'react';

type SelectOption = {
  value: string;
  label: string;
};

export default function Select({
  value,
  options,
  onChange,
}: {
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const selectRef = useRef<HTMLDivElement>(null);
  const selectedOption = options.find((option) => option.value === value) ?? options[0];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (selectRef.current && !selectRef.current.contains(event.target as Node)) setIsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div ref={selectRef} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
        className="flex min-w-32 items-center justify-between gap-3 rounded-lg border border-brand-border-accent bg-brand-bg-accent px-3 py-2 text-sm text-brand-text-primary outline-none hover:bg-brand-bg-accent-hover hover:border-brand-border-accent-hover"
      >
        {selectedOption.label}
        <svg
          className="h-4 w-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m6 9 6 6 6-6" />
        </svg>
      </button>
      {isOpen && (
        <ul
          role="listbox"
          className="absolute left-0 z-40 mt-1 min-w-full overflow-hidden rounded-lg border border-brand-border-primary bg-brand-bg-secondary py-1 shadow-lg"
        >
          {options.map((option) => (
            <li
              key={option.value}
              role="option"
              aria-selected={option.value === value}
              tabIndex={0}
              onClick={() => {
                onChange(option.value);
                setIsOpen(false);
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  onChange(option.value);
                  setIsOpen(false);
                }
              }}
              className="cursor-pointer whitespace-nowrap px-3 py-2 text-sm text-brand-text-primary hover:bg-brand-bg-ternary hover:text-brand-text-accent-hover"
            >
              {option.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
