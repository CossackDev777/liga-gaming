'use client';

import { useEffect, useState } from 'react';
import { MultiSelectFilter } from '../FilterComponents';
import FilterWrapper, { BaseFilterState } from '../FilterWrapper';

export interface LiveCasinoFilterState extends BaseFilterState {
    currencies: Record<string, boolean>;
}

export const defaultLiveCasinoFilterState: LiveCasinoFilterState = {
    currencies: {},
};

interface LiveCasinoFilterPanelProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onFiltersChange: (filters: LiveCasinoFilterState) => void;
    currentFilters: LiveCasinoFilterState;
}

export default function LiveCasinoFilterPanel({
    isOpen,
    onOpenChange,
    onFiltersChange,
    currentFilters,
}: LiveCasinoFilterPanelProps) {
    const [filters, setFilters] = useState<LiveCasinoFilterState>(currentFilters);

    useEffect(() => {
        setFilters(currentFilters);
    }, [currentFilters]);

    const handleMultiSelectChange = (
        key: keyof Pick<LiveCasinoFilterState, 'currencies'>,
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

    const currencyOptions = [
        { value: 'PHP', label: 'PHP' },
        { value: 'USD', label: 'USD' },
        { value: 'EUR', label: 'EUR' },
        { value: 'THB', label: 'THB' },
        { value: 'VND', label: 'VND' },
        { value: 'MYR', label: 'MYR' },
        { value: 'IDR', label: 'IDR' },
        { value: 'CNY', label: 'CNY' },
    ];

    return (
        <FilterWrapper
            isOpen={isOpen}
            onOpenChange={onOpenChange}
            onFiltersChange={onFiltersChange}
            currentFilters={filters}
            defaultFilters={defaultLiveCasinoFilterState}
            title="Live Casino Filter"
            subtitle="Filter live casino providers by currency."
        >
            <MultiSelectFilter
                title="Currency"
                options={currencyOptions}
                selectedValues={filters.currencies}
                onChange={(value, checked) => handleMultiSelectChange('currencies', value, checked)}
            />
        </FilterWrapper>
    );
}
