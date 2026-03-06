import { PromotionBonusClaimandReleaseReportMonthlyFilters } from '@/components/Reports/promotionBonusClaimandReleaseReportMonthly/components/Filters';
import { InputText } from 'primereact/inputtext';
import { useEffect, useState } from 'react';
import { DropdownFilter } from '../FilterComponents';
import FilterWrapper from '../FilterWrapper';

export interface PromotionBonusClaimandReleaseReportMonthlyFilterPanelProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    currentFilters: PromotionBonusClaimandReleaseReportMonthlyFilters;
    onFiltersChange: (filters: PromotionBonusClaimandReleaseReportMonthlyFilters) => void;
}

export const defaultPromotionBonusClaimandReleaseReportMonthlyFilters: PromotionBonusClaimandReleaseReportMonthlyFilters =
    {
        month: undefined,
        year: undefined,
        promotionName: undefined,
    };

export default function PromotionBonusClaimandReleaseReportMonthlyFilterPanel({
    isOpen,
    onOpenChange,
    currentFilters,
    onFiltersChange,
}: PromotionBonusClaimandReleaseReportMonthlyFilterPanelProps) {
    const [filters, setFilters] =
        useState<PromotionBonusClaimandReleaseReportMonthlyFilters>(currentFilters);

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

    const updateFilters = (
        updatedFields: Partial<PromotionBonusClaimandReleaseReportMonthlyFilters>,
    ) => {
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
            defaultFilters={defaultPromotionBonusClaimandReleaseReportMonthlyFilters}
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
                            month: value,
                        })
                    }
                />
                <DropdownFilter
                    title="Year"
                    options={optionsYears}
                    selectedValue={filters.year || undefined}
                    onChange={(value: string | undefined) =>
                        updateFilters({
                            year: value,
                        })
                    }
                />
            </div>

            <div className="space-y-2">
                <label className="text-sm font-medium text-gray-800">Promotion Name</label>
                <InputText
                    value={filters.promotionName || ''}
                    onChange={(e) =>
                        updateFilters({
                            promotionName: e.target.value,
                        })
                    }
                    placeholder="Enter Promotion Name"
                    className="w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-700"
                />
            </div>
        </FilterWrapper>
    );
}
