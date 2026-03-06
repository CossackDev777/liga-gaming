import Searchbar from '@/components/Search/Search';
import { BaseFilterState } from '@/components/Sheet/FilterWrapper';
import MonthlyTrafficSourcePerformanceFilterPanel from '@/components/Sheet/reports/monthlyTrafficSourcePerformanceFilterPanel';
import { Filter } from 'lucide-react';
import { useState } from 'react';

export interface MonthlyTrafficSourcePerformanceFilters extends BaseFilterState {
    month?: string;
    year?: string;
    affiliateCode?: string;
}

interface FiltersProps {
    filters: MonthlyTrafficSourcePerformanceFilters;
    onFiltersChange: (filters: MonthlyTrafficSourcePerformanceFilters) => void;
}

export default function Filters({ filters, onFiltersChange }: FiltersProps) {
    const [isOpen, setIsOpen] = useState(false);

    const handleSearchChange = (value: string) => {
        onFiltersChange({ ...filters, affiliateCode: value });
    };

    return (
        <div className="flex items-center justify-between gap-3">
            <div className="w-full">
                <Searchbar
                    triggerType="page"
                    color="#ffffff"
                    searchTerm={filters.affiliateCode || ''}
                    onSearchChange={handleSearchChange}
                    placeholder="Search By Affiliate Code"
                />
            </div>
            <button
                className="flex h-[45px] items-center justify-center gap-[10px] rounded-[10px] border border-[#E0E0E0] bg-[#EEE] px-5 transition-colors hover:bg-gray-200"
                onClick={() => setIsOpen(true)}
            >
                <Filter className="h-4 w-4" />
                <span>Filter</span>
            </button>

            <MonthlyTrafficSourcePerformanceFilterPanel
                isOpen={isOpen}
                onOpenChange={setIsOpen}
                currentFilters={filters}
                onFiltersChange={onFiltersChange}
            />
        </div>
    );
}
