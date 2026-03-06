'use client';

import { useEffect, useState } from 'react';
import { Button as PrimeButton } from 'primereact/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';

export type FilterState = {
  accountStatus: Record<string, boolean>;
  referral: Record<string, boolean>;
};

export const defaultFilterState: FilterState = {
  accountStatus: { active: false, pending: false, inactive: false },
  referral: { referred: false, 'not referred': false },
};

interface Props {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onFiltersChange: (filters: FilterState) => void;
  currentFilters: FilterState;
}

export default function UserFilterPanel({
  isOpen,
  onOpenChange,
  onFiltersChange,
  currentFilters,
}: Props) {
  const [filters, setFilters] = useState<FilterState>(currentFilters);

  useEffect(() => {
    setFilters(currentFilters);
  }, [currentFilters]);

  const handleMultiChange = <T extends keyof FilterState>(
    key: T,
    value: string,
    checked: boolean,
  ) => {
    const updated = {
      ...filters,
      [key]: {
        ...(filters[key] as Record<string, boolean>),
        [value]: checked,
      },
    };
    setFilters(updated);
    onFiltersChange(updated);
  };

  const renderMultiSelect = (
    title: string,
    key: keyof FilterState,
    options: { label: string; value: string }[],
  ) => (
    <div className="space-y-2">
      <Label className="font-medium">{title}</Label>
      <div className="flex flex-wrap gap-2">
        {options.map(({ label, value }) => {
          const isSelected = (filters[key] as Record<string, boolean>)[value];
          return (
            <button
              key={value}
              type="button"
              onClick={() => handleMultiChange(key, value, !isSelected)}
              className={`flex flex-1 items-center gap-2 rounded border px-3 py-2 text-sm transition-colors ${
                isSelected
                  ? 'border-blue-600 bg-blue-600 text-white'
                  : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
              } `}
            >
              <div
                className={`flex h-4 w-4 items-center justify-center rounded-full border-2 ${isSelected ? 'border-white' : 'border-gray-300'} `}
              >
                {isSelected && <div className="h-2 w-2 rounded-full bg-white"></div>}
              </div>
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent className="flex w-[540px] flex-col p-0">
        <SheetHeader className="mb-4 px-6 pt-6">
          <SheetTitle className="text-xl font-semibold text-gray-900">User Filter</SheetTitle>
          <p className="text-sm text-gray-500">All available filters</p>
        </SheetHeader>

        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-4 pr-2">
          <Separator className="border-t border-gray-200" />

          {renderMultiSelect('Type', 'referral', [
            { label: 'Master', value: 'active' },
            { label: 'WhiteLavel', value: 'whitelavel' },
            { label: 'Sub WhiteLavel', value: 'subwhitelavel' },
          ])}

          {renderMultiSelect('Status', 'accountStatus', [
            { label: 'Active', value: 'active' },
            { label: 'Inactive', value: 'inactive' },
          ])}

          <div className="flex gap-2">
            <PrimeButton
              outlined
              className="flex flex-1 items-center justify-center rounded border border-gray-200 bg-white px-2.5 py-2"
              onClick={() => {
                onOpenChange(false);
              }}
            >
              Cancel
            </PrimeButton>
            <PrimeButton
              className="flex flex-1 items-center justify-center rounded bg-blue-600 px-2.5 py-2 text-white"
              onClick={() => {
                onFiltersChange(filters);
                onOpenChange(false);
              }}
            >
              Apply
            </PrimeButton>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
