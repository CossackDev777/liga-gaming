'use client';

import { useEffect, useState } from 'react';
import { SortFilter } from '../FilterComponents';
import FilterWrapper, { BaseFilterState } from '../FilterWrapper';

export interface PermissionTemplateFilterState extends BaseFilterState {
  searchTerm: string;
  createdFrom?: Date;
  createdTo?: Date;
  templateNameSort: 'asc' | 'desc' | null;
  createdTimeSort: 'asc' | 'desc' | null;
}

export const defaultPermissionTemplateFilterState: PermissionTemplateFilterState = {
  searchTerm: '',
  createdFrom: undefined,
  createdTo: undefined,
  templateNameSort: null,
  createdTimeSort: null,
};

interface PermissionTemplateFilterPanelProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onFiltersChange: (filters: PermissionTemplateFilterState) => void;
  currentFilters: PermissionTemplateFilterState;
  availablePermissions?: { key: string; category: string; risk_level: string }[];
  availableCreators?: string[];
}

export default function PermissionTemplateFilterPanel({
  isOpen,
  onOpenChange,
  onFiltersChange,
  currentFilters,
}: PermissionTemplateFilterPanelProps) {
  const [filters, setFilters] = useState<PermissionTemplateFilterState>(currentFilters);

  useEffect(() => {
    setFilters(currentFilters);
  }, [currentFilters]);

  const handleSortChange = (
    key: 'templateNameSort' | 'createdTimeSort',
    direction: 'asc' | 'desc' | null,
  ) => {
    const updated = {
      ...filters,
      templateNameSort: key === 'templateNameSort' ? direction : null,
      createdTimeSort: key === 'createdTimeSort' ? direction : null,
    };
    setFilters(updated);
    onFiltersChange(updated);
  };

  return (
    <FilterWrapper
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      onFiltersChange={onFiltersChange}
      currentFilters={filters}
      defaultFilters={defaultPermissionTemplateFilterState}
      title="Permission Template Filter"
      subtitle="Filter templates by categories, risk levels, and other criteria."
    >
      <SortFilter
        title="Sort by Template Name"
        value={filters.templateNameSort}
        onChange={(direction) => handleSortChange('templateNameSort', direction)}
        ascLabel="A to Z"
        descLabel="Z to A"
      />

      <SortFilter
        title="Sort by Creation Date"
        value={filters.createdTimeSort}
        onChange={(direction) => handleSortChange('createdTimeSort', direction)}
        ascLabel="Oldest First"
        descLabel="Newest First"
      />
    </FilterWrapper>
  );
}
