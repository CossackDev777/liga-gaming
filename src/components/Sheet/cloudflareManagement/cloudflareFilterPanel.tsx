"use client";

import { useEffect, useState } from "react";
import { MultiSelectFilter } from "../FilterComponents";
import FilterWrapper, { BaseFilterState } from "../FilterWrapper";


export interface CloudflareFilterState extends BaseFilterState {
  permissions_valid: Record<string, boolean>;
  status: Record<string, boolean>;
}

export const defaultCloudflareFilterState: CloudflareFilterState = {
  permissions_valid: { true: false, false: false },
  status: { active: false, inactive: false },
  searchTerm: ''
};

interface CloudflareFilterPanelProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onFiltersChange: (filters: CloudflareFilterState) => void;
  currentFilters: CloudflareFilterState;
}

export default function CloudflareFilterPanel({
  isOpen,
  onOpenChange,
  onFiltersChange,
  currentFilters,
}: CloudflareFilterPanelProps) {
  const [filters, setFilters] = useState<CloudflareFilterState>(currentFilters);

  useEffect(() => {
    setFilters(currentFilters);
  }, [currentFilters]);

  const handleMultiSelectChange = (
    key: keyof Pick<CloudflareFilterState, 'permissions_valid' | 'status'>,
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

  // Filter options
  const permissionValidOptions = [
    { label: "True", value: "true" },
    { label: "False", value: "false" },
  ];

  const statusOptions = [
    { label: "Connected", value: "connected" },
    { label: "Disconnected", value: "disconnected" },
  ];

  return (
    <FilterWrapper
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      onFiltersChange={onFiltersChange}
      currentFilters={filters}
      defaultFilters={defaultCloudflareFilterState}
      title="Cloudflare Filter"
      subtitle="All available filters"
    >
      <MultiSelectFilter
        title="Permission Valid"
        options={permissionValidOptions}
        selectedValues={filters.permissions_valid}
        onChange={(value, checked) => 
          handleMultiSelectChange('permissions_valid', value, checked)
        }
        columns={2}
      />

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