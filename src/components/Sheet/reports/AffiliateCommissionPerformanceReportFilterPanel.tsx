import { InputText } from 'primereact/inputtext';
import { useEffect, useState } from 'react';
import { DropdownFilter } from '../FilterComponents';
import FilterWrapper, { BaseFilterState } from '../FilterWrapper';

export interface AffiliateCommissionPerformanceReportFilters extends BaseFilterState {
    month?: string;
    year?: string;
    affiliateId?: string;
    affiliateUsername?: string;
}

export interface AffiliateCommissionPerformanceReportFilterPanelProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onFiltersChange: (filters: AffiliateCommissionPerformanceReportFilters) => void;
    currentFilters: AffiliateCommissionPerformanceReportFilters;
}

export const defaultAffiliateCommissionPerformanceReportFilters: AffiliateCommissionPerformanceReportFilters =
    {
        month: '',
        year: '',
        affiliateId: '',
        affiliateUsername: '',
    };

export default function AffiliateCommissionPerformanceReportFilterPanel({
    isOpen,
    onOpenChange,
    currentFilters,
    onFiltersChange,
}: AffiliateCommissionPerformanceReportFilterPanelProps) {
    const [filters, setFilters] =
        useState<AffiliateCommissionPerformanceReportFilters>(currentFilters);

    const optionsMonths = [
        { label: 'January', value: '1' },
        { label: 'February', value: '2' },
        { label: 'March', value: '3' },
        { label: 'April', value: '4' },
        { label: 'May', value: '5' },
        { label: 'June', value: '6' },
        { label: 'July', value: '7' },
        { label: 'August', value: '8' },
        { label: 'September', value: '9' },
        { label: 'October', value: '10' },
        { label: 'November', value: '11' },
        { label: 'December', value: '12' },
    ];

    const optionsYears = Array.from({ length: 5 }, (_, i) => {
        const year = new Date().getFullYear() - i;
        return { label: year.toString(), value: year.toString() };
    });

    useEffect(() => {
        setFilters(currentFilters);
    }, [currentFilters]);

    const updateFilters = (updatedFields: Partial<AffiliateCommissionPerformanceReportFilters>) => {
        const updated = {
            ...filters,
            ...updatedFields,
        };
        setFilters(updated);
        onFiltersChange(updated);
    };

    return (
        <FilterWrapper
            isOpen={isOpen}
            onOpenChange={onOpenChange}
            onFiltersChange={onFiltersChange}
            currentFilters={filters}
            defaultFilters={defaultAffiliateCommissionPerformanceReportFilters}
            title="Report Filters"
            hideSearch
        >
            <div className="flex gap-3">
                <DropdownFilter
                    title="Month"
                    options={optionsMonths}
                    selectedValue={filters.month || undefined}
                    onChange={(value: string | undefined) =>
                        updateFilters({
                            month: value ?? '',
                        })
                    }
                />
                <DropdownFilter
                    title="Year"
                    options={optionsYears}
                    selectedValue={filters.year || undefined}
                    onChange={(value: string | undefined) =>
                        updateFilters({
                            year: value ?? '',
                        })
                    }
                />
            </div>

            <div className="space-y-2">
                <label className="text-sm font-medium text-gray-800">Affiliate ID</label>
                <InputText
                    value={filters.affiliateId || ''}
                    onChange={(e) =>
                        updateFilters({
                            affiliateId: e.target.value,
                        })
                    }
                    placeholder="Enter Affiliate ID"
                    className="w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-700"
                />
            </div>

            <div className="space-y-2">
                <label className="text-sm font-medium text-gray-800">Affiliate Username</label>
                <InputText
                    value={filters.affiliateUsername || ''}
                    onChange={(e) =>
                        updateFilters({
                            affiliateUsername: e.target.value,
                        })
                    }
                    placeholder="Enter Affiliate Username"
                    className="w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-700"
                />
            </div>
        </FilterWrapper>
    );
}
