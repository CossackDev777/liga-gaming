'use client';

import { useEffect, useState } from 'react';
import { MultiSelectFilter } from '../FilterComponents';
import FilterWrapper, { BaseFilterState } from '../FilterWrapper';

export interface GameProviderConfigFilterState extends BaseFilterState {
    status: Record<string, boolean>;
}

export const defaultGameProviderConfigFilterState: GameProviderConfigFilterState = {
    status: {},
};

interface GameProviderConfigFilterPanelProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onFiltersChange: (filters: GameProviderConfigFilterState) => void;
    currentFilters: GameProviderConfigFilterState;
}

export function GameProviderConfigFilterPanel({
    isOpen,
    onOpenChange,
    onFiltersChange,
    currentFilters,
}: GameProviderConfigFilterPanelProps) {
    const [filters, setFilters] = useState<GameProviderConfigFilterState>(currentFilters);

    useEffect(() => {
        setFilters(currentFilters);
    }, [currentFilters]);

    const handleMultiSelectChange = (
        key: keyof Pick<GameProviderConfigFilterState, 'status'>,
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
        { label: 'All', value: 'all' },
        { label: 'Active', value: 'active' },
        { label: 'Inactive', value: 'inactive' },
    ];

    return (
        <FilterWrapper
            isOpen={isOpen}
            onOpenChange={onOpenChange}
            onFiltersChange={onFiltersChange}
            currentFilters={filters}
            defaultFilters={defaultGameProviderConfigFilterState}
            title="Provider Filter"
        >
            <MultiSelectFilter
                title="Status"
                options={statusOptions}
                selectedValues={filters.status}
                onChange={(value, checked) => handleMultiSelectChange('status', value, checked)}
                columns={3}
            />
        </FilterWrapper>
    );
}

export default GameProviderConfigFilterPanel;
