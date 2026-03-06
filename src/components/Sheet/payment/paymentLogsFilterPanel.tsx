'use client';

import { useEffect, useState } from 'react';
import { DropdownFilter, DateTimeRangeFilter } from '../FilterComponents';
import FilterWrapper, { BaseFilterState } from '../FilterWrapper';
import { getActionTypeOptions, getResourceTypeOptions } from '@/data/api/Payment/paymentLogsTable';

export interface PaymentLogsFilterState extends BaseFilterState {
    searchTerm: string;
    action_type?: string;
    resource_type?: string;
    date_from?: Date;
    date_to?: Date;
}

export const defaultPaymentLogsFilterState: PaymentLogsFilterState = {
    searchTerm: '',
    action_type: undefined,
    resource_type: undefined,
    date_from: undefined,
    date_to: undefined,
};

interface PaymentLogsFilterPanelProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onFiltersChange: (filters: PaymentLogsFilterState) => void;
    currentFilters: PaymentLogsFilterState;
    tenantId?: string;
}

export default function PaymentLogsFilterPanel({
    isOpen,
    onOpenChange,
    onFiltersChange,
    currentFilters,
}: PaymentLogsFilterPanelProps) {
    const [filters, setFilters] = useState<PaymentLogsFilterState>(currentFilters);

    // Use static options from API spec
    const actionTypeOptions = getActionTypeOptions();
    const resourceTypeOptions = getResourceTypeOptions();

    useEffect(() => {
        setFilters(currentFilters);
    }, [currentFilters]);

    const handleDropdownChange = (key: string, value: string | undefined) => {
        const updated = { ...filters, [key]: value };
        setFilters(updated);
        onFiltersChange(updated);
    };

    const handleDateRangeChange = (from: Date | undefined, to: Date | undefined) => {
        const updated = { ...filters, date_from: from, date_to: to };
        setFilters(updated);
        onFiltersChange(updated);
    };

    return (
        <FilterWrapper
            isOpen={isOpen}
            onOpenChange={onOpenChange}
            onFiltersChange={onFiltersChange}
            currentFilters={filters}
            defaultFilters={defaultPaymentLogsFilterState}
            title="Payment Logs Filter"
            subtitle="Filter audit logs by action type, resource type, and date range."
        >
            <DropdownFilter
                title="Action Type"
                options={actionTypeOptions}
                selectedValue={filters.action_type}
                onChange={(value) => handleDropdownChange('action_type', value)}
                placeholder="Select action type"
            />

            <DropdownFilter
                title="Resource Type"
                options={resourceTypeOptions}
                selectedValue={filters.resource_type}
                onChange={(value) => handleDropdownChange('resource_type', value)}
                placeholder="Select resource type"
            />

            <DateTimeRangeFilter
                label="Date Range"
                from={filters.date_from}
                to={filters.date_to}
                onChange={handleDateRangeChange}
                showTime={true}
                placeholder="Select date range"
            />
        </FilterWrapper>
    );
}
