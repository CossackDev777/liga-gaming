'use client';

import { useEffect, useState } from 'react';
import { MultiSelectFilter, DateTimeRangeFilter } from '../FilterComponents';
import FilterWrapper, { BaseFilterState } from '../FilterWrapper';
import { ActiveCategory } from '@/data/api/Aggregator/gameConfigurationApi';

// Individual Games Filter State
export interface IndividualGamesFilterState extends BaseFilterState {
    searchTerm: string;
    providerStatus: Record<string, boolean>;
    gameStatus: Record<string, boolean>;
    gameCategories: Record<string, boolean>;
    dateFrom: Date | undefined;
    dateTo: Date | undefined;
}

export const defaultIndividualGamesFilterState: IndividualGamesFilterState = {
    searchTerm: '',
    providerStatus: {},
    gameStatus: {},
    gameCategories: {},
    dateFrom: undefined,
    dateTo: undefined,
};

interface IndividualGamesFilterPanelProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onFiltersChange: (filters: IndividualGamesFilterState) => void;
    currentFilters: IndividualGamesFilterState;
    categories?: ActiveCategory[];
}

export function IndividualGamesFilterPanel({
    isOpen,
    onOpenChange,
    onFiltersChange,
    currentFilters,
    categories = [],
}: IndividualGamesFilterPanelProps) {
    const [filters, setFilters] = useState<IndividualGamesFilterState>(currentFilters);

    useEffect(() => {
        setFilters(currentFilters);
    }, [currentFilters]);

    const handleMultiSelectChange = (
        key: 'providerStatus' | 'gameStatus' | 'gameCategories',
        value: string,
        checked: boolean,
    ) => {
        const updated = {
            ...filters,
            [key]: {
                ...filters[key],
                [value]: checked,
            },
        };
        setFilters(updated);
        onFiltersChange(updated);
    };

    const handleDateRangeChange = (from: Date | undefined, to: Date | undefined) => {
        const updated = {
            ...filters,
            dateFrom: from,
            dateTo: to,
        };
        setFilters(updated);
        onFiltersChange(updated);
    };

    const providerStatusOptions = [
        { label: 'Active Provider', value: 'active' },
        { label: 'Inactive Provider', value: 'inactive' },
    ];

    const gameStatusOptions = [
        { label: 'Active Game', value: 'active' },
        { label: 'Inactive Game', value: 'inactive' },
    ];

    // Dynamic category options from props - using new API types
    const gameCategoryOptions = categories.map((cat) => ({
        label: cat.category_name,
        value: cat.category_value,
    }));

    return (
        <FilterWrapper
            isOpen={isOpen}
            onOpenChange={onOpenChange}
            onFiltersChange={onFiltersChange}
            currentFilters={filters}
            defaultFilters={defaultIndividualGamesFilterState}
            title="Game Filter"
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

            <MultiSelectFilter
                title="Game Status"
                options={gameStatusOptions}
                selectedValues={filters.gameStatus}
                onChange={(value, checked) => handleMultiSelectChange('gameStatus', value, checked)}
                columns={2}
            />

            <MultiSelectFilter
                title="Game Categories"
                options={gameCategoryOptions}
                selectedValues={filters.gameCategories}
                onChange={(value, checked) =>
                    handleMultiSelectChange('gameCategories', value, checked)
                }
                columns={3}
            />

            <DateTimeRangeFilter
                label="Date Range"
                from={filters.dateFrom}
                to={filters.dateTo}
                onChange={handleDateRangeChange}
                showTime={false}
            />
        </FilterWrapper>
    );
}

export default IndividualGamesFilterPanel;
