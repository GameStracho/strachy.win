import type React from 'react';
import { useId } from 'react';

export default function Checkbox({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: React.ReactNode;
}) {
  const id = useId();

  return (
    <div className="group">
      <label
        htmlFor={id}
        className="flex cursor-pointer items-center gap-2 text-sm font-medium text-brand-text-secondary group-hover:text-brand-text-accent-hover"
      >
        {/* Hidden native checkbox for accessibility */}
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="sr-only"
        />
        {/* Custom visual checkbox */}
        <span
          aria-hidden="true"
          className={`flex h-4 w-4 flex-shrink-0 items-center justify-center rounded border transition-colors ${
            checked
              ? 'border-brand-border-accent group-hover:border-brand-border-accent-hover bg-brand-bg-accent group-hover:bg-brand-bg-accent-hover'
              : 'border-brand-border-primary bg-brand-bg-secondary group-hover:bg-brand-bg-ternary'
          }`}
        >
          {checked && (
            <svg
              className="h-3 w-3 text-brand-text-primary"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="3"
                d="M5 13l4 4L19 7"
              />
            </svg>
          )}
        </span>
        {label}
      </label>
    </div>
  );
}
