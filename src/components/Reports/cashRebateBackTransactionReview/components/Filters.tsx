import Searchbar from '@/components/Search/Search';
import {
    CashRebateBackTransactionReviewFilterPanel,
    CashRebateBackTransactionReviewFilters,
} from '@/components/Sheet/reports/cashRebateBackTransactionReviewFilterPanel';
import { Filter } from 'lucide-react';
import { useState } from 'react';

interface FiltersProps {
    filters: CashRebateBackTransactionReviewFilters;
    onFiltersChange: (filters: CashRebateBackTransactionReviewFilters) => void;
}

export default function Filters({ filters, onFiltersChange }: FiltersProps) {
    const [isOpen, setIsOpen] = useState(false);

    const handleSearchChange = (value: string) => {
        onFiltersChange({ ...filters, userName: value });
    };

    return (
        <div className="flex items-center justify-between gap-3">
            <div className="w-full">
                <Searchbar
                    triggerType="page"
                    color="#ffffff"
                    searchTerm={filters.userName || ''}
                    placeholder="Search by User Name"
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

            <CashRebateBackTransactionReviewFilterPanel
                isOpen={isOpen}
                onOpenChange={setIsOpen}
                currentFilters={filters}
                onFiltersChange={onFiltersChange}
            />
        </div>
    );
}
