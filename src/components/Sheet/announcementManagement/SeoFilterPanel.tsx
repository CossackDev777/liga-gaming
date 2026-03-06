'use client';

import { useEffect, useState } from 'react';
import {
    RangeFilter,
    SortFilter,
    MultiSelectFilter,
    SortDirection,
} from '@/components/Sheet/FilterComponents';
import FilterWrapper, { BaseFilterState } from '@/components/Sheet/FilterWrapper';

export type SeoStatusKey = 'configured' | 'not_configured';

export interface SeoFilterState extends BaseFilterState {
    pathRulesMin?: number;
    pathRulesMax?: number;
    scriptCountMin?: number;
    scriptCountMax?: number;
    usernameSort: SortDirection;
    statuses: Record<SeoStatusKey, boolean>;
}

export const defaultSeoFilterState: SeoFilterState = {
    pathRulesMin: undefined,
    pathRulesMax: undefined,
    scriptCountMin: undefined,
    scriptCountMax: undefined,
    usernameSort: null,
    statuses: {} as Record<SeoStatusKey, boolean>,
};

const SEO_STATUSES = {
    configured: 'Configured',
    not_configured: 'Not Configured',
};

const handledStatuses = Object.entries(SEO_STATUSES).map(([key, value]) => ({
    label: value,
    value: key,
}));

interface SeoFilterPanelProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onFiltersChange: (filters: SeoFilterState) => void;
    currentFilters: SeoFilterState;
}

export default function SeoFilterPanel({
    isOpen,
    onOpenChange,
    onFiltersChange,
    currentFilters,
}: SeoFilterPanelProps) {
    const [filters, setFilters] = useState<SeoFilterState>(currentFilters);

    useEffect(() => {
        if (isOpen) {
            setFilters(currentFilters);
        }
    }, [currentFilters, isOpen]);

    const handleRangeChange = (
        minKey: keyof SeoFilterState,
        maxKey: keyof SeoFilterState,
        minValue: number | undefined,
        maxValue: number | undefined,
    ) => {
        const updatedFilters = {
            ...filters,
            [minKey]: minValue,
            [maxKey]: maxValue,
        };
        setFilters(updatedFilters);
        onFiltersChange(updatedFilters);
    };

    const handleUsernameSortChange = (direction: SortDirection) => {
        const updatedFilters = {
            ...filters,
            usernameSort: direction,
        };
        setFilters(updatedFilters);
        onFiltersChange(updatedFilters);
    };

    const handleMultiSelectChange = (
        key: keyof SeoFilterState,
        value: string,
        checked: boolean,
    ) => {
        setFilters((prev) => ({
            ...prev,
            [key]: {
                ...(prev[key] as Record<string, boolean>),
                [value]: checked,
            },
        }));
        onFiltersChange({
            ...filters,
            [key]: {
                ...(filters[key] as Record<string, boolean>),
                [value]: checked,
            },
        });
    };

    return (
        <FilterWrapper
            isOpen={isOpen}
            onOpenChange={onOpenChange}
            onFiltersChange={onFiltersChange}
            currentFilters={filters}
            defaultFilters={defaultSeoFilterState}
            title="SEO filter"
            subtitle="All available achievement filters."
        >
            <RangeFilter
                label="Path Rules"
                minValue={filters.pathRulesMin}
                maxValue={filters.pathRulesMax}
                onMinChange={(val) =>
                    handleRangeChange('pathRulesMin', 'pathRulesMax', val, filters.pathRulesMax)
                }
                onMaxChange={(val) =>
                    handleRangeChange('pathRulesMin', 'pathRulesMax', filters.pathRulesMin, val)
                }
                placeholder="value"
            />

            <RangeFilter
                label="Script Count"
                minValue={filters.scriptCountMin}
                maxValue={filters.scriptCountMax}
                onMinChange={(val) =>
                    handleRangeChange(
                        'scriptCountMin',
                        'scriptCountMax',
                        val,
                        filters.scriptCountMax,
                    )
                }
                onMaxChange={(val) =>
                    handleRangeChange(
                        'scriptCountMin',
                        'scriptCountMax',
                        filters.scriptCountMin,
                        val,
                    )
                }
                placeholder="value"
            />

            <SortFilter
                title="Username"
                value={filters.usernameSort}
                onChange={handleUsernameSortChange}
                ascLabel="From A-Z"
                descLabel="From Z-A"
            />

            <MultiSelectFilter
                title="Status"
                options={handledStatuses}
                selectedValues={filters.statuses}
                onChange={(value, checked) => handleMultiSelectChange('statuses', value, checked)}
            />
        </FilterWrapper>
    );
}
