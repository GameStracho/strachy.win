import type React from 'react';

type MultiSelectProps = {
  options: string[];
  selectedValues: string[];
  onChange: (values: string[]) => void;
  allLabel: React.ReactNode;
};

export default function MultiSelect({
  options,
  selectedValues,
  onChange,
  allLabel,
}: MultiSelectProps) {
  const toggleValue = (value: string) => {
    if (value === 'all') {
      onChange([]);
      return;
    }

    onChange(
      selectedValues.includes(value)
        ? selectedValues.filter((selectedValue) => selectedValue !== value)
        : [...selectedValues, value]
    );
  };

  const getButtonClassName = (isSelected: boolean) =>
    `rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
      isSelected
        ? 'border-brand-border-accent bg-brand-bg-accent text-brand-text-primary hover:border-brand-border-accent-hover hover:bg-brand-bg-accent-hover'
        : 'border-brand-border-primary bg-brand-bg-secondary hover:bg-brand-bg-ternary text-brand-text-secondary hover:text-brand-text-accent-hover'
    }`;

  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        onClick={() => toggleValue('all')}
        className={getButtonClassName(selectedValues.length === 0)}
      >
        {allLabel}
      </button>
      {options.map((option) => (
        <button
          key={option}
          type="button"
          onClick={() => toggleValue(option)}
          className={getButtonClassName(selectedValues.includes(option))}
        >
          {option}
        </button>
      ))}
    </div>
  );
}
