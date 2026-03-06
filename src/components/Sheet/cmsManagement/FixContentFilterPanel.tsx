'use client';

import { useEffect, useState } from 'react';
import { DateTimeRangeFilter, MultiSelectFilter } from '../FilterComponents';
import FilterWrapper, { BaseFilterState } from '../FilterWrapper';

export type FixContentStatusKey = 'configured' | 'not_configured';
export type FixContentTypeKey = 'popup' | 'banner' | 'notice' | 'type4';
export type FixContentLanguageKey = 'en' | 'th' | 'my';

export interface FixContentFilterState extends BaseFilterState {
    statuses: Record<FixContentStatusKey, boolean>;
    startDate?: number;
    endDate?: number;
    types: Record<FixContentTypeKey, boolean>;
    languages: Record<FixContentLanguageKey, boolean>;
}

export const defaultFixContentFilterState: FixContentFilterState = {
    statuses: {} as Record<FixContentStatusKey, boolean>,
    startDate: undefined,
    endDate: undefined,
    types: {} as Record<FixContentTypeKey, boolean>,
    languages: { en: true } as Record<FixContentLanguageKey, boolean>,
    searchTerm: '',
};

const FIX_CONTENT_STATUSES = {
    configured: 'Configured',
    not_configured: 'Not Configured',
};

const FIX_CONTENT_TYPES = {
    popup: 'Popup',
    banner: 'Banner',
    notice: 'Notice',
    type4: 'Type 4',
};

const FIX_CONTENT_LANGUAGES = {
    en: 'English',
    th: 'Thailand',
    my: 'Malaysia',
};

const handledStatuses = Object.entries(FIX_CONTENT_STATUSES).map(([key, value]) => ({
    label: value,
    value: key,
}));

const handledTypes = Object.entries(FIX_CONTENT_TYPES).map(([key, value]) => ({
    label: value,
    value: key,
}));

const handledLanguages = Object.entries(FIX_CONTENT_LANGUAGES).map(([key, value]) => ({
    label: value,
    value: key,
}));

interface FixContentFilterPanelProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onFiltersChange: (filters: FixContentFilterState) => void;
    currentFilters: FixContentFilterState;
}

export default function FixContentFilterPanel({
    isOpen,
    onOpenChange,
    onFiltersChange,
    currentFilters,
}: FixContentFilterPanelProps) {
    const [filters, setFilters] = useState<FixContentFilterState>(currentFilters);

    useEffect(() => {
        if (isOpen) {
            setFilters(currentFilters);
        }
    }, [currentFilters, isOpen]);
    const handleMultiSelectChange = (
        key: keyof FixContentFilterState,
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

    const handleDateChange = (from?: Date, to?: Date) => {
        const updatedFilters = {
            ...filters,
            startDate: from ? from.getTime() : undefined,
            endDate: to ? to.getTime() : undefined,
        };

        setFilters(updatedFilters);

        onFiltersChange(updatedFilters);
    };

    return (
        <FilterWrapper
            isOpen={isOpen}
            onOpenChange={onOpenChange}
            onFiltersChange={onFiltersChange}
            currentFilters={filters}
            defaultFilters={defaultFixContentFilterState}
            title="Content Filter"
            subtitle="All available filters"
        >
            <DateTimeRangeFilter
                label="Date range"
                from={filters.startDate ? new Date(filters.startDate) : undefined}
                to={filters.endDate ? new Date(filters.endDate) : undefined}
                onChange={handleDateChange}
            />

            <MultiSelectFilter
                title="Type"
                options={handledTypes}
                selectedValues={filters.types}
                onChange={(value, checked) => handleMultiSelectChange('types', value, checked)}
            />

            <MultiSelectFilter
                title="Status"
                options={handledStatuses}
                selectedValues={filters.statuses}
                onChange={(value, checked) => handleMultiSelectChange('statuses', value, checked)}
            />

            <MultiSelectFilter
                title="Language"
                options={handledLanguages}
                selectedValues={filters.languages}
                onChange={(value, checked) => handleMultiSelectChange('languages', value, checked)}
            />
        </FilterWrapper>
    );
}
