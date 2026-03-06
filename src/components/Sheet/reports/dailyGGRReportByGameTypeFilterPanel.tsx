import { DailyGGRReportByGameTypeFilters } from '@/components/Reports/dailyGGRReportByGameType/components/Filters';
import { useEffect, useState } from 'react';
import { DateTimeRangeFilter, MultiSelectDropdownFilter } from '../FilterComponents';
import FilterWrapper from '../FilterWrapper';

interface DailyGGRReportByGameTypeFilterPanelProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    currentFilters: DailyGGRReportByGameTypeFilters;
    onFiltersChange: (filters: DailyGGRReportByGameTypeFilters) => void;
}

export const defaultDailyGGRReportByGameTypeFilters: DailyGGRReportByGameTypeFilters = {
    startDate: undefined,
    endDate: undefined,
    gameCategories: {
        Slots: false,
        'Live Casino': false,
        Sportsbook: false,
    },
};

export default function DailyGGRReportByGameTypeFilterPanel({
    isOpen,
    onOpenChange,
    currentFilters,
    onFiltersChange,
}: DailyGGRReportByGameTypeFilterPanelProps) {
    const [filters, setFilters] = useState<DailyGGRReportByGameTypeFilters>(currentFilters);

    const gameCategoryOptions = [
        { label: 'Slots', value: 'Slots' },
        { label: 'Live Casino', value: 'Live Casino' },
        { label: 'Sportsbook', value: 'Sportsbook' },
        { label: 'Game Shows', value: 'Game Shows' },
        { label: 'Virtual Sports', value: 'Virtual Sports' },
        { label: 'Table Games', value: 'Table Games' },
        { label: 'Jackpot', value: 'Jackpot' },
    ];

    const handleMultiSelectChange = (
        key: keyof Pick<DailyGGRReportByGameTypeFilters, 'gameCategories'>,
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
            defaultFilters={defaultDailyGGRReportByGameTypeFilters}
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
