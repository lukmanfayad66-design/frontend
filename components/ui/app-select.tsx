'use client';

import { useCallback, type ReactNode } from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';

export type AppSelectOption = {
  value: string;
  label: string;
};

type AppSelectProps = {
  id?: string;
  name?: string;
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  options: readonly AppSelectOption[];
  onValueChange?: (value: string) => void;
  required?: boolean;
  disabled?: boolean;
  ariaLabel?: string;
  startAdornment?: ReactNode;
  triggerClassName?: string;
  contentClassName?: string;
};

const EMPTY_OPTION_VALUE = '__app_select_empty_option__';

export function AppSelect({
  id,
  name,
  value,
  defaultValue,
  placeholder,
  options,
  onValueChange,
  required,
  disabled,
  ariaLabel,
  startAdornment,
  triggerClassName,
  contentClassName,
}: AppSelectProps) {
  const hasEmptyOption = options.some((option) => option.value === '');
  const mapValue = (candidate: string | undefined) => {
    if (candidate === '') return hasEmptyOption ? EMPTY_OPTION_VALUE : undefined;
    return candidate;
  };
  const handleValueChange = useCallback(
    (nextValue: string) => {
      onValueChange?.(nextValue === EMPTY_OPTION_VALUE ? '' : nextValue);
    },
    [onValueChange],
  );

  return (
    <Select
      value={value === undefined ? undefined : mapValue(value) ?? ''}
      defaultValue={defaultValue === undefined ? undefined : mapValue(defaultValue)}
      onValueChange={handleValueChange}
      name={name}
      required={required}
      disabled={disabled}
    >
      <SelectTrigger
        id={id}
        aria-label={ariaLabel}
        className={cn(
          'h-11 w-full rounded-md border border-input bg-background px-3 text-sm',
          triggerClassName,
        )}
      >
        {startAdornment}
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent
        className={cn(
          'max-h-[var(--radix-select-content-available-height)] w-[var(--radix-select-trigger-width)]',
          contentClassName,
        )}
      >
        {options.map((option) => (
          <SelectItem
            key={option.value}
            value={option.value === '' ? EMPTY_OPTION_VALUE : option.value}
          >
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
