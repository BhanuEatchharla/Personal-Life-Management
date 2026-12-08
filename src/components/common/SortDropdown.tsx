'use client';

import { ArrowUpDown } from 'lucide-react';
import { FilterDropdown, type FilterOption } from './FilterDropdown';

interface SortDropdownProps<T extends string> {
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string }[];
  className?: string;
}

/** "Sort: …" dropdown. */
export function SortDropdown<T extends string>({ value, onChange, options, className }: SortDropdownProps<T>) {
  const prefixed: FilterOption[] = options.map((o) => ({ value: o.value, label: `Sort: ${o.label}` }));
  return (
    <FilterDropdown
      label="Sort"
      value={value}
      onChange={(next) => onChange(next as T)}
      options={prefixed}
      icon={ArrowUpDown}
      className={className}
      neutral
    />
  );
}
