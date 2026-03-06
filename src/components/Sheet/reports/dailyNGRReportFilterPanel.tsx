'use client';

import { DailyNGRReportFilters } from '@/components/Reports/dailyNGRReport/components/Filters';
import { defaultDailyNGRReportFilters } from '@/components/Reports/dailyNGRReport/page';
import { useEffect, useState } from 'react';
import { DateTimeRangeFilter, MultiSelectDropdownFilter } from '../FilterComponents';
import FilterWrapper from '../FilterWrapper';

export interface DailyNGRReportFilterPanelProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    currentFilters: DailyNGRReportFilters;
    onFiltersChange: (filters: DailyNGRReportFilters) => void;
}

export default function DailyNGRReportFilterPanel({
    isOpen,
    onOpenChange,
    currentFilters,
    onFiltersChange,
}: DailyNGRReportFilterPanelProps) {
    const [filters, setFilters] = useState<DailyNGRReportFilters>(currentFilters);

    const currencyOptions = [
        { label: 'USD', value: 'USD' },
        { label: 'EUR', value: 'EUR' },
        { label: 'MYR', value: 'MYR' },
        { label: 'THB', value: 'THB' },
        { label: 'SGD', value: 'SGD' },
        { label: 'GBP', value: 'GBP' },
    ];

    useEffect(() => {
        setFilters(currentFilters);
    }, [currentFilters]);

    const handleMultiSelectChange = (
        key: keyof Pick<DailyNGRReportFilters, 'currencies'>,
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

    const updateFilters = (updatedFields: Partial<DailyNGRReportFilters>) => {
        const updated = { ...filters, ...updatedFields };
        setFilters(updated);
        onFiltersChange(updated);
    };

    return (
        <FilterWrapper
            isOpen={isOpen}
            onOpenChange={onOpenChange}
            onFiltersChange={onFiltersChange}
            currentFilters={filters}
            defaultFilters={defaultDailyNGRReportFilters}
            title="Report Filters"
            hideSearch
        >
            <DateTimeRangeFilter
                label="Date Range"
                from={filters.dateFrom ? new Date(filters.dateFrom) : undefined}
                to={filters.dateTo ? new Date(filters.dateTo) : undefined}
                onChange={(from, to) =>
                    updateFilters({
                        dateFrom: from ? from.toISOString() : undefined,
                        dateTo: to ? to.toISOString() : undefined,
                    })
                }
            />

            <MultiSelectDropdownFilter
                label="Currencies"
                options={currencyOptions}
                selectedValues={filters.currencies}
                onChange={(value, checked) => handleMultiSelectChange('currencies', value, checked)}
                placeholder="Select Currencies"
            />
        </FilterWrapper>
    );
}
