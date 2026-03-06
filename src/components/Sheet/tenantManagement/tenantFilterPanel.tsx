'use client';

import { useEffect, useState } from 'react';
import { MultiSelectFilter } from '../FilterComponents';
import FilterWrapper, { BaseFilterState } from '../FilterWrapper';

export interface TenantFilterState extends BaseFilterState {
    status: Record<string, boolean>;
}

export const defaultTenantFilterState: TenantFilterState = {
    status: { active: false, inactive: false },
    searchTerm: '',
};

interface TenantFilterPanelProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onFiltersChange: (filters: TenantFilterState) => void;
    currentFilters: TenantFilterState;
}

export default function TenantFilterPanel({
    isOpen,
    onOpenChange,
    onFiltersChange,
    currentFilters,
}: TenantFilterPanelProps) {
    const [filters, setFilters] = useState<TenantFilterState>(currentFilters);

    useEffect(() => {
        setFilters(currentFilters);
    }, [currentFilters]);

    const handleMultiSelectChange = (
        key: keyof Pick<TenantFilterState, 'status'>,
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

    // Filter options
    const statusOptions = [
        { label: 'Active', value: 'active' },
        { label: 'Non active', value: 'nonactive' },
    ];

    return (
        <FilterWrapper
            isOpen={isOpen}
            onOpenChange={onOpenChange}
            onFiltersChange={onFiltersChange}
            currentFilters={filters}
            defaultFilters={defaultTenantFilterState}
            title="Sub Tenant Filter"
            subtitle="All available filters"
        >
            <MultiSelectFilter
                title="Status"
                options={statusOptions}
                selectedValues={filters.status}
                onChange={(value, checked) => handleMultiSelectChange('status', value, checked)}
            />
        </FilterWrapper>
    );
}
