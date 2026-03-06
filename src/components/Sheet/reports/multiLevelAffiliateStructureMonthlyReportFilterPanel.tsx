import { MultiLevelAffiliateStructureMonthlyReportFilters } from '@/components/Reports/multiLevelAffiliateStructureMonthlyReport/components/Filters';
import { InputText } from 'primereact/inputtext';
import { useEffect, useState } from 'react';
import { DropdownFilter } from '../FilterComponents';
import FilterWrapper from '../FilterWrapper';

export interface MultiLevelAffiliateStructureMonthlyReportFilterPanelProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    currentFilters: MultiLevelAffiliateStructureMonthlyReportFilters;
    onFiltersChange: (filters: MultiLevelAffiliateStructureMonthlyReportFilters) => void;
}

export const defaultMultiLevelAffiliateStructureMonthlyReportFilters: MultiLevelAffiliateStructureMonthlyReportFilters =
    {
        month: undefined,
        year: undefined,
        affiliateName: undefined,
    };

export default function MultiLevelAffiliateStructureMonthlyReportFilterPanel({
    isOpen,
    onOpenChange,
    currentFilters,
    onFiltersChange,
}: MultiLevelAffiliateStructureMonthlyReportFilterPanelProps) {
    const [filters, setFilters] =
        useState<MultiLevelAffiliateStructureMonthlyReportFilters>(currentFilters);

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
        updatedFields: Partial<MultiLevelAffiliateStructureMonthlyReportFilters>,
    ) => {
        const updated = { ...filters, ...updatedFields };
        setFilters(updated);
        onFiltersChange(updated);
    };

    return (
        <FilterWrapper
            isOpen={isOpen}
            onOpenChange={onOpenChange}
            onFiltersChange={onFiltersChange}
            defaultFilters={defaultMultiLevelAffiliateStructureMonthlyReportFilters}
            currentFilters={filters}
            title="Report Filter"
            hideSearch
        >
            <div className="flex gap-2">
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
                <label className="text-sm font-medium text-gray-800">Affiliate Name</label>
                <InputText
                    value={filters.affiliateName || ''}
                    onChange={(e) =>
                        updateFilters({
                            affiliateName: e.target.value || undefined,
                        })
                    }
                    placeholder="Search By Affiliate Name"
                    className="w-full rounded-md border border-gray-300 p-2"
                />
            </div>
        </FilterWrapper>
    );
}
