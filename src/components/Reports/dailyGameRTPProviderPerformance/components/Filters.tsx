import Searchbar from '@/components/Search/Search';
import { BaseFilterState } from '@/components/Sheet/FilterWrapper';
import DailyGameRTPProviderPerformanceFilterPanel from '@/components/Sheet/reports/dailyGameRTPProviderPerformanceFilterPanel';
import { Filter } from 'lucide-react';
import { useState } from 'react';

export interface DailyGameRTPProviderPerformanceFilters extends BaseFilterState {
    startDate?: string;
    endDate?: string;
    search?: string;
    gameCategories?: Record<string, boolean>;
}

interface FiltersProps {
    filters: DailyGameRTPProviderPerformanceFilters;
    onFiltersChange: (filters: DailyGameRTPProviderPerformanceFilters) => void;
}

export default function Filters({ filters, onFiltersChange }: FiltersProps) {
    const [isOpen, setIsOpen] = useState(false);

    const handleSearchChange = (searchTerm: string) => {
        onFiltersChange({
            ...filters,
            search: searchTerm,
        });
    };

    return (
        <div className="flex items-center justify-between gap-3">
            <div className="w-full">
                <Searchbar
                    triggerType="header"
                    color="#ffffff"
                    searchTerm={filters.search || ''}
                    onSearchChange={handleSearchChange}
                    placeholder="Filter By Provider Name Or Game Name"
                />
            </div>

            <button
                className="ml-auto flex h-[45px] items-center justify-center gap-[10px] rounded-[10px] border border-[#E0E0E0] bg-[#EEE] px-5 transition-colors hover:bg-gray-200"
                onClick={() => {
                    setIsOpen(true);
                }}
            >
                <Filter className="h-4 w-4" />
                <span>Filter</span>
            </button>

            <DailyGameRTPProviderPerformanceFilterPanel
                isOpen={isOpen}
                onOpenChange={setIsOpen}
                currentFilters={filters}
                onFiltersChange={onFiltersChange}
            />
        </div>
    );
}
