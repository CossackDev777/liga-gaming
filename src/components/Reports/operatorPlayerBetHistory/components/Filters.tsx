import Searchbar from '@/components/Search/Search';
import { BaseFilterState } from '@/components/Sheet/FilterWrapper';
import OperatorBetHistoryFilterPanel from '@/components/Sheet/reports/OperatorPlayerBetHistoryFilterPanel';
import { FetchOperatorPlayerBetHistoryParams } from '@/data/api/Reports/operatorPlayerBetHistoryReportTable';
import { Filter } from 'lucide-react';
import { useState } from 'react';

export interface OperatorPlayerBetHistoryFilters
    extends BaseFilterState,
        Omit<FetchOperatorPlayerBetHistoryParams, 'page' | 'pageSize'> {}

interface FiltersProps {
    filters: OperatorPlayerBetHistoryFilters;
    onFiltersChange: (filters: OperatorPlayerBetHistoryFilters) => void;
}

export default function Filters({ filters, onFiltersChange }: FiltersProps) {
    const [isOpen, setIsOpen] = useState(false);

    const handleSearchChange = (value: string) => {
        onFiltersChange({ ...filters, betId: value });
    };

    return (
        <div className="flex items-center justify-between gap-3">
            <div className="w-full">
                <Searchbar
                    placeholder="Search by Bet ID"
                    triggerType="page"
                    color="#ffffff"
                    searchTerm={filters.betId || ''}
                    onSearchChange={handleSearchChange}
                />
            </div>
            <button
                className="flex h-[45px] items-center justify-center gap-[10px] rounded-[10px] border border-[#E0E0E0] bg-[#EEE] px-5 transition-colors hover:bg-gray-200"
                onClick={() => setIsOpen(true)}
            >
                <Filter className="h-4 w-4" />
                <span>Filter</span>
            </button>

            <OperatorBetHistoryFilterPanel
                isOpen={isOpen}
                onOpenChange={setIsOpen}
                filters={filters}
                onFiltersChange={onFiltersChange}
            />
        </div>
    );
}
