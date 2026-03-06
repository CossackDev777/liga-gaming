'use client';

import { useEffect, useState } from 'react';
import { MultiSelectFilter } from '../FilterComponents';
import FilterWrapper, { BaseFilterState } from '../FilterWrapper';

// Provider Filter State
export interface GameProviderFilterState extends BaseFilterState {
    searchTerm: string;
    providerStatus: Record<string, boolean>;
}

export const defaultGameProviderFilterState: GameProviderFilterState = {
    searchTerm: '',
    providerStatus: {},
};

// Category Filter State
export interface GameCategoryFilterState extends BaseFilterState {
    searchTerm: string;
    categoryStatus: Record<string, boolean>;
    featuredPosition: Record<string, boolean>;
}

export const defaultGameCategoryFilterState: GameCategoryFilterState = {
    searchTerm: '',
    categoryStatus: {},
    featuredPosition: {},
};

// Provider Filter Panel
interface GameProviderFilterPanelProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onFiltersChange: (filters: GameProviderFilterState) => void;
    currentFilters: GameProviderFilterState;
}

export function GameProviderFilterPanel({
    isOpen,
    onOpenChange,
    onFiltersChange,
    currentFilters,
}: GameProviderFilterPanelProps) {
    const [filters, setFilters] = useState<GameProviderFilterState>(currentFilters);

    useEffect(() => {
        setFilters(currentFilters);
    }, [currentFilters]);

    const handleMultiSelectChange = (
        key: keyof Pick<GameProviderFilterState, 'providerStatus'>,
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

    const providerStatusOptions = [
        { label: 'Active Provider', value: 'active' },
        { label: 'Inactive Provider', value: 'inactive' },
    ];

    return (
        <FilterWrapper
            isOpen={isOpen}
            onOpenChange={onOpenChange}
            onFiltersChange={onFiltersChange}
            currentFilters={filters}
            defaultFilters={defaultGameProviderFilterState}
            title="Provider Filter"
        >
            <MultiSelectFilter
                title="Provider Status"
                options={providerStatusOptions}
                selectedValues={filters.providerStatus}
                onChange={(value, checked) =>
                    handleMultiSelectChange('providerStatus', value, checked)
                }
                columns={2}
            />
        </FilterWrapper>
    );
}

// Category Filter Panel
interface GameCategoryFilterPanelProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onFiltersChange: (filters: GameCategoryFilterState) => void;
    currentFilters: GameCategoryFilterState;
}

export function GameCategoryFilterPanel({
    isOpen,
    onOpenChange,
    onFiltersChange,
    currentFilters,
}: GameCategoryFilterPanelProps) {
    const [filters, setFilters] = useState<GameCategoryFilterState>(currentFilters);

    useEffect(() => {
        setFilters(currentFilters);
    }, [currentFilters]);

    const handleMultiSelectChange = (
        key: keyof Pick<GameCategoryFilterState, 'categoryStatus' | 'featuredPosition'>,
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

    const categoryStatusOptions = [
        { label: 'Active Category', value: 'active' },
        { label: 'Inactive Category', value: 'inactive' },
    ];

    const featuredPositionOptions = [
        { label: 'Top 1', value: 'top1' },
        { label: 'Top 2', value: 'top2' },
        { label: 'Top 3', value: 'top3' },
        { label: 'None', value: 'none' },
    ];

    return (
        <FilterWrapper
            isOpen={isOpen}
            onOpenChange={onOpenChange}
            onFiltersChange={onFiltersChange}
            currentFilters={filters}
            defaultFilters={defaultGameCategoryFilterState}
            title="Category Filter"
        >
            <MultiSelectFilter
                title="Category Status"
                options={categoryStatusOptions}
                selectedValues={filters.categoryStatus}
                onChange={(value, checked) =>
                    handleMultiSelectChange('categoryStatus', value, checked)
                }
                columns={2}
            />

            <MultiSelectFilter
                title="Featured Position"
                options={featuredPositionOptions}
                selectedValues={filters.featuredPosition}
                onChange={(value, checked) =>
                    handleMultiSelectChange('featuredPosition', value, checked)
                }
                columns={4}
            />
        </FilterWrapper>
    );
}

export default GameProviderFilterPanel;
