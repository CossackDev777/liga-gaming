import { DailyGameRTPProviderPerformanceFilters } from '@/components/Reports/dailyGameRTPProviderPerformance/components/Filters';
import { useEffect, useState } from 'react';
import { DateTimeRangeFilter, MultiSelectDropdownFilter } from '../FilterComponents';
import FilterWrapper from '../FilterWrapper';

interface DailyGameRTPProviderPerformanceFilterPanelProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    currentFilters: DailyGameRTPProviderPerformanceFilters;
    onFiltersChange: (filters: DailyGameRTPProviderPerformanceFilters) => void;
}

export const defaultDailyGameRTPProviderPerformanceFilters: DailyGameRTPProviderPerformanceFilters =
    {
        startDate: undefined,
        endDate: undefined,
        search: undefined,
        gameCategories: {
            Slots: false,
            'Live Casino': false,
            'Table Games': false,
        },
    };

export default function DailyGameRTPProviderPerformanceFilterPanel({
    isOpen,
    onOpenChange,
    currentFilters,
    onFiltersChange,
}: DailyGameRTPProviderPerformanceFilterPanelProps) {
    const [filters, setFilters] = useState<DailyGameRTPProviderPerformanceFilters>(currentFilters);

    const gameCategoryOptions = [
        { label: 'Slots', value: 'Slots' },
        { label: 'Live Casino', value: 'Live Casino' },
        { label: 'Table Games', value: 'Table Games' },
    ];

    const handleMultiSelectChange = (
        key: keyof Pick<DailyGameRTPProviderPerformanceFilters, 'gameCategories'>,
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

    useEffect(() => {
        setFilters(currentFilters);
    }, [currentFilters]);

    return (
        <FilterWrapper
            isOpen={isOpen}
            onOpenChange={onOpenChange}
            onFiltersChange={onFiltersChange}
            defaultFilters={defaultDailyGameRTPProviderPerformanceFilters}
            currentFilters={filters}
            title="Report Filter"
            hideSearch
        >
            <DateTimeRangeFilter
                label="Date Range"
                from={filters.startDate ? new Date(filters.startDate) : undefined}
                to={filters.endDate ? new Date(filters.endDate) : undefined}
                onChange={(from, to) => {
                    const updated = {
                        ...filters,
                        startDate: from ? from.toISOString() : undefined,
                        endDate: to ? to.toISOString() : undefined,
                    };
                    setFilters(updated);
                    onFiltersChange(updated);
                }}
            />

            <MultiSelectDropdownFilter
                label="Game Categories"
                options={gameCategoryOptions}
                selectedValues={filters.gameCategories ?? {}}
                onChange={(value, checked) =>
                    handleMultiSelectChange('gameCategories', value, checked)
                }
                placeholder="Select Game Categories"
            />
        </FilterWrapper>
    );
}
