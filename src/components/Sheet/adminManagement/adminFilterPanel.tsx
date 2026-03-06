'use client';

import { useEffect, useState } from 'react';
import { MultiSelectFilter, SortFilter, DateTimeFilter } from '../FilterComponents';
import FilterWrapper, { BaseFilterState } from '../FilterWrapper';
import { FetchAdminsParams } from '@/data/api/User/adminManagementTable';

type ApiSortOrder = NonNullable<FetchAdminsParams['sort_order']>;

export interface AdminFilterState extends BaseFilterState {
  searchTerm: string;
  usernameSort: ApiSortOrder | null;
  nicknameSort: ApiSortOrder | null;
  createdAtSort: ApiSortOrder | null;
  lastActiveSort: ApiSortOrder | null;
  createdFrom?: Date;
  createdTo?: Date;
  lastActiveFrom?: Date;
  status: Record<string, boolean>;
  permissionTemplates: Record<string, boolean>;
}

export const defaultAdminFilterState: AdminFilterState = {
  searchTerm: '',
  usernameSort: null,
  nicknameSort: null,
  createdAtSort: null,
  lastActiveSort: null,
  createdFrom: undefined,
  createdTo: undefined,
  lastActiveFrom: undefined,
  status: {
    ACTIVE: false,
    SUSPENDED: false,
  },
  permissionTemplates: {
    'template-550e8400-e29b-41d4': false, // Finance Admin
    'template-660e8400-e29b-41d4': false, // Support Admin
    'template-770e8400-e29b-41d4': false, // Marketing Admin
    'template-880e8400-e29b-41d4': false, // Operations Admin
  },
};

interface AdminFilterPanelProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onFiltersChange: (filters: AdminFilterState) => void;
  currentFilters: AdminFilterState;
}

export default function AdminFilterPanel({
  isOpen,
  onOpenChange,
  onFiltersChange,
  currentFilters,
}: AdminFilterPanelProps) {
  const [filters, setFilters] = useState<AdminFilterState>(currentFilters);

  useEffect(() => {
    setFilters(currentFilters);
  }, [currentFilters]);

  const updateFilters = (newPartial: Partial<AdminFilterState>) => {
    const newFilters = { ...filters, ...newPartial };

    setFilters(newFilters);
    onFiltersChange(newFilters);
  };

  const handleMultiSelectChange = (
    key: keyof Pick<AdminFilterState, 'status' | 'permissionTemplates'>,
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

  const statusOptions = [
    { label: 'Active', value: 'ACTIVE' },
    { label: 'Suspended', value: 'SUSPENDED' },
  ];

  const permissionTemplateOptions = [
    { label: 'Finance Admin', value: 'template-550e8400-e29b-41d4' },
    { label: 'Support Admin', value: 'template-660e8400-e29b-41d4' },
    { label: 'Marketing Admin', value: 'template-770e8400-e29b-41d4' },
    { label: 'Operations Admin', value: 'template-880e8400-e29b-41d4' },
  ];

  return (
    <FilterWrapper
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      onFiltersChange={onFiltersChange}
      currentFilters={filters}
      defaultFilters={defaultAdminFilterState}
      title="Admin Filter"
      subtitle="Filter admin accounts by various criteria"
    >
      <MultiSelectFilter
        title="Account Status"
        options={statusOptions}
        selectedValues={filters.status}
        onChange={(value, checked) => handleMultiSelectChange('status', value, checked)}
      />

      <MultiSelectFilter
        title="Permission Template"
        options={permissionTemplateOptions}
        selectedValues={filters.permissionTemplates}
        onChange={(value, checked) =>
          handleMultiSelectChange('permissionTemplates', value, checked)
        }
        columns={2}
      />

      <DateTimeFilter
        label="Created Date From"
        value={filters.createdFrom}
        onChange={(date) => updateFilters({ createdFrom: date })}
        showTime={false}
      />

      <DateTimeFilter
        label="Created Date To"
        value={filters.createdTo}
        onChange={(date) => updateFilters({ createdTo: date })}
        showTime={false}
      />

      <DateTimeFilter
        label="Last Active From"
        value={filters.lastActiveFrom}
        onChange={(date) => updateFilters({ lastActiveFrom: date })}
        showTime={true}
      />

      <SortFilter
        title="Username"
        value={filters.usernameSort}
        onChange={(direction: ApiSortOrder | null) => updateFilters({ usernameSort: direction })}
        ascLabel="A to Z"
        descLabel="Z to A"
      />

      <SortFilter
        title="Nickname"
        value={filters.nicknameSort}
        onChange={(direction: ApiSortOrder | null) => updateFilters({ nicknameSort: direction })}
        ascLabel="A to Z"
        descLabel="Z to A"
      />

      <SortFilter
        title="Created Date"
        value={filters.createdAtSort}
        onChange={(direction: ApiSortOrder | null) => updateFilters({ createdAtSort: direction })}
        ascLabel="Oldest First"
        descLabel="Newest First"
      />

      <SortFilter
        title="Last Active"
        value={filters.lastActiveSort}
        onChange={(direction: ApiSortOrder | null) => updateFilters({ lastActiveSort: direction })}
        ascLabel="Oldest First"
        descLabel="Most Recent First"
      />
    </FilterWrapper>
  );
}
