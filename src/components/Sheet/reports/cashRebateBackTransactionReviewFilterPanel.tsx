'use client';

import { useEffect, useState } from 'react';
import { InputText } from 'primereact/inputtext';
import { DateTimeRangeFilter } from '../FilterComponents';
import FilterWrapper, { BaseFilterState } from '../FilterWrapper';

export interface CashRebateBackTransactionReviewFilters extends BaseFilterState {
    startDate?: string;
    endDate?: string;
    userName?: string;
}

export const defaultCashRebateBackTransactionReviewFilters: CashRebateBackTransactionReviewFilters =
    {
        startDate: undefined,
        endDate: undefined,
        userName: undefined,
    };

interface PanelProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    currentFilters: CashRebateBackTransactionReviewFilters;
    onFiltersChange: (filters: CashRebateBackTransactionReviewFilters) => void;
}

export function CashRebateBackTransactionReviewFilterPanel({
    isOpen,
    onOpenChange,
    currentFilters,
    onFiltersChange,
}: PanelProps) {
    const [filters, setFilters] = useState<CashRebateBackTransactionReviewFilters>(currentFilters);

    useEffect(() => {
        setFilters(currentFilters);
    }, [currentFilters]);

    const updateFilters = (newPartial: Partial<CashRebateBackTransactionReviewFilters>) => {
        const updated = { ...filters, ...newPartial };
        setFilters(updated);
        onFiltersChange(updated);
    };

    return (
        <FilterWrapper
            isOpen={isOpen}
            onOpenChange={onOpenChange}
            onFiltersChange={onFiltersChange}
            currentFilters={filters}
            defaultFilters={defaultCashRebateBackTransactionReviewFilters}
            title="Report Filters"
            hideSearch
        >
            <div className="space-y-6">
                <DateTimeRangeFilter
                    label="Date Range"
                    from={filters.startDate ? new Date(filters.startDate) : undefined}
                    to={filters.endDate ? new Date(filters.endDate) : undefined}
                    onChange={(from, to) =>
                        updateFilters({
                            startDate: from ? from.toISOString() : undefined,
                            endDate: to ? to.toISOString() : undefined,
                        })
                    }
                />

                <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-800">User Name</label>
                    <InputText
                        value={filters.userName}
                        onChange={(e) =>
                            updateFilters({
                                userName: e.target.value,
                            })
                        }
                        placeholder="Enter User Name"
                        className="w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-700"
                    />
                </div>
            </div>
        </FilterWrapper>
    );
}
