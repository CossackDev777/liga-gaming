"use client";

import { useEffect, useState } from "react";
import { MultiSelectFilter } from "../FilterComponents";
import FilterWrapper, { BaseFilterState } from "../FilterWrapper";

export interface DomainFilterState extends BaseFilterState {
  types: Record<string, boolean>;
  status: Record<string, boolean>;
}

export const defaultDomainFilterState: DomainFilterState = {
  types: { master: false, whitelabel: false, subwhitelabel: false },
  status: { active: false, inactive: false },
  searchTerm: ''
};

interface DomainFilterPanelProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onFiltersChange: (filters: DomainFilterState) => void;
  currentFilters: DomainFilterState;
}

export default function DomainFilterPanel({
  isOpen,
  onOpenChange,
  onFiltersChange,
  currentFilters,
}: DomainFilterPanelProps) {
  const [filters, setFilters] = useState<DomainFilterState>(currentFilters);

  useEffect(() => {
    setFilters(currentFilters);
  }, [currentFilters]);

  const handleMultiSelectChange = (
    key: keyof Pick<DomainFilterState, 'types' | 'status'>,
    value: string,
    checked: boolean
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

  const statusOptions = [
    { label: "Active", value: "active" },
    { label: "Non active", value: "nonactive" },
  ];

  return (
    <FilterWrapper
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      onFiltersChange={onFiltersChange}
      currentFilters={filters}
      defaultFilters={defaultDomainFilterState}
      title="Domain Filter"
      subtitle="All available filters"
    >

      <MultiSelectFilter
        title="Status"
        options={statusOptions}
        selectedValues={filters.status}
        onChange={(value, checked) => 
          handleMultiSelectChange('status', value, checked)
        }
      />
    </FilterWrapper>
  );
}