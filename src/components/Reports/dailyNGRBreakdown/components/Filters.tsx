'use client';

import { BaseFilterState } from '@/components/Sheet/FilterWrapper';
import { DateTimeRangeFilter } from '@/components/Sheet/FilterComponents';
import { RefreshCw } from 'lucide-react';

export interface DailyNGRBreakdownFilters extends BaseFilterState {
    dateFrom?: string;
    dateTo?: string;
}

export const defaultDailyNGRBreakdownFilters: DailyNGRBreakdownFilters = {
    dateFrom: undefined,
    dateTo: undefined,
};

interface FiltersProps {
    filters: DailyNGRBreakdownFilters;
    onFiltersChange: (filters: DailyNGRBreakdownFilters) => void;
    onReset: () => void;
}

export default function Filters({ filters, onFiltersChange, onReset }: FiltersProps) {
    return (
        <div className="flex w-full items-center justify-between">
            <div className="w-fit">
                <DateTimeRangeFilter
                    label=""
                    from={filters.dateFrom ? new Date(filters.dateFrom) : undefined}
                    to={filters.dateTo ? new Date(filters.dateTo) : undefined}
                    onChange={(from, to) =>
                        onFiltersChange({
                            ...filters,
                            dateFrom: from?.toISOString(),
                            dateTo: to?.toISOString(),
                        })
                    }
                />
            </div>
            <div className="flex gap-2">
                <button
                    onClick={onReset}
                    className="flex cursor-pointer items-center gap-1 rounded-md border-2 border-[#2463eb] bg-white px-4 py-2 text-[#2463eb] transition-colors hover:bg-blue-50"
                >
                    <RefreshCw className="h-4 w-4" />
                    Reset
                </button>
            </div>
        </div>
    );
}
