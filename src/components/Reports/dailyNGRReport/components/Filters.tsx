'use client';

import { BaseFilterState } from '@/components/Sheet/FilterWrapper';
import DailyNGRReportFilterPanel from '@/components/Sheet/reports/dailyNGRReportFilterPanel';
import { Filter } from 'lucide-react';
import { useState } from 'react';

export interface DailyNGRReportFilters extends BaseFilterState {
    dateFrom?: string;
    dateTo?: string;
    currencies: Record<string, boolean>;
}

interface FiltersProps {
    filters: DailyNGRReportFilters;
    onFiltersChange: (filters: DailyNGRReportFilters) => void;
}

export default function Filters({ filters, onFiltersChange }: FiltersProps) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="flex items-center justify-between gap-3">
            <button
                className="ml-auto flex h-[45px] items-center justify-center gap-[10px] rounded-[10px] border border-[#E0E0E0] bg-[#EEE] px-5 transition-colors hover:bg-gray-200"
                onClick={() => {
                    setIsOpen(true);
                }}
            >
                <Filter className="h-4 w-4" />
                <span>Filter</span>
            </button>

            <DailyNGRReportFilterPanel
                isOpen={isOpen}
                onOpenChange={setIsOpen}
                currentFilters={filters}
                onFiltersChange={onFiltersChange}
            />
        </div>
    );
}
