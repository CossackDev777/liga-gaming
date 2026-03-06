import Searchbar from '@/components/Search/Search';
import AffiliateCommissionPerformanceReportFilterPanel, {
    AffiliateCommissionPerformanceReportFilters,
} from '@/components/Sheet/reports/AffiliateCommissionPerformanceReportFilterPanel';
import { Filter } from 'lucide-react';
import { useState } from 'react';

interface FiltersProps {
    filters: AffiliateCommissionPerformanceReportFilters;
    onFiltersChange: (filters: AffiliateCommissionPerformanceReportFilters) => void;
}

export default function Filters({ filters, onFiltersChange }: FiltersProps) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="flex items-center justify-between gap-3">
            <div className="w-full">
                <Searchbar
                    triggerType="page"
                    color="#ffffff"
                    searchTerm={filters.affiliateUsername || ''}
                    onSearchChange={(term: string) =>
                        onFiltersChange({
                            ...filters,
                            affiliateUsername: term,
                        })
                    }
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

            <AffiliateCommissionPerformanceReportFilterPanel
                isOpen={isOpen}
                onOpenChange={(open: boolean) => setIsOpen(open)}
                onFiltersChange={(filters: AffiliateCommissionPerformanceReportFilters) => {
                    onFiltersChange(filters);
                }}
                currentFilters={filters}
            />
        </div>
    );
}
