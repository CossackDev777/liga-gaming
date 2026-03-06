'use client';

import { useEffect, useState } from 'react';
import {
    SortFilter,
    DropdownFilter,
    DateTimeRangeFilter,
    MultiSelectFilter,
    SortDirection,
} from '../FilterComponents';
import FilterWrapper from '../FilterWrapper';
import { DepositRequestFilterState } from '@/lib/store/slices/tableSlices/Payment/depositRequestTableSlice';

export const defaultDepositFilterState: DepositRequestFilterState = {
    searchTerm: '',
    status: undefined,
    checking: undefined,
    date_from: undefined,
    date_to: undefined,
    currency: undefined,
    search_username: undefined,
    search_user_id: undefined,
    search_reference: undefined,
    search_device_id: undefined,
    search_ip: undefined,
    search_affiliate: undefined,
    search_approved_by: undefined,
    search_bank_account: undefined,
    user_id: undefined,
    affiliate_code: undefined,
    gateway_id: undefined,
    deposit_type: undefined,
};

interface DepositRequestFilterPanelProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onFiltersChange: (filters: DepositRequestFilterState) => void;
    currentFilters: DepositRequestFilterState;
    tenantId: string;
}

export default function DepositRequestFilterPanel({
    isOpen,
    onOpenChange,
    onFiltersChange,
    currentFilters,
}: DepositRequestFilterPanelProps) {
    const [filters, setFilters] = useState<DepositRequestFilterState>(currentFilters);
    const [usernameSort, setUsernameSort] = useState<SortDirection>(null);
    const [currencySelections, setCurrencySelections] = useState<Record<string, boolean>>({});
    const [statusSelections, setStatusSelections] = useState<Record<string, boolean>>({});

    useEffect(() => {
        setFilters(currentFilters);
    }, [currentFilters]);

    const dateFrom = filters.date_from ? new Date(filters.date_from * 1000) : undefined;
    const dateTo = filters.date_to ? new Date(filters.date_to * 1000) : undefined;

    const handleSortChange = (direction: SortDirection) => {
        setUsernameSort(direction);
        const updated = {
            ...filters,
            sort_by: direction ? 'username' : undefined,
            sort_order: direction || undefined,
        };
        setFilters(updated);
        onFiltersChange(updated);
    };

    const handleDropdownChange = (
        key: keyof DepositRequestFilterState,
        value: string | undefined,
    ) => {
        const updated = { ...filters, [key]: value };
        setFilters(updated);
        onFiltersChange(updated);
    };

    const handleDateRangeChange = (from: Date | undefined, to: Date | undefined) => {
        const updated = {
            ...filters,
            date_from: from ? Math.floor(from.getTime() / 1000) : undefined,
            date_to: to ? Math.floor(to.getTime() / 1000) : undefined,
        };
        setFilters(updated);
        onFiltersChange(updated);
    };

    const handleCurrencyChange = (value: string, checked: boolean) => {
        const newSelections = { ...currencySelections, [value]: checked };
        setCurrencySelections(newSelections);

        const selectedCurrencies = Object.entries(newSelections)
            .filter(([, isSelected]) => isSelected)
            .map(([currency]) => currency);

        const updated = {
            ...filters,
            currency: selectedCurrencies.length === 1 ? selectedCurrencies[0] : undefined,
        };
        setFilters(updated);
        onFiltersChange(updated);
    };

    const handleStatusChange = (value: string, checked: boolean) => {
        const newSelections = { ...statusSelections, [value]: checked };
        setStatusSelections(newSelections);

        const selectedStatuses = Object.entries(newSelections)
            .filter(([, isSelected]) => isSelected)
            .map(([status]) => status);

        const updated = {
            ...filters,
            status:
                selectedStatuses.length === 1
                    ? (selectedStatuses[0] as DepositRequestFilterState['status'])
                    : undefined,
        };
        setFilters(updated);
        onFiltersChange(updated);
    };

    const talentTypeOptions = [
        { value: 'gateway', label: 'Gateway' },
        { value: 'manual', label: 'Manual' },
        { value: 'crypto', label: 'Crypto' },
    ];

    const depositMethodOptions = [
        { value: 'bank_transfer', label: 'Bank Transfer' },
        { value: 'credit_card', label: 'Credit Card' },
        { value: 'e_wallet', label: 'E-Wallet' },
        { value: 'crypto', label: 'Cryptocurrency' },
        { value: 'qr_code', label: 'QR Code' },
    ];

    const currencyOptions = [
        { value: 'USD', label: 'USD' },
        { value: 'EUR', label: 'EUR' },
        { value: 'GBP', label: 'GBP' },
        { value: 'MYR', label: 'MYR' },
        { value: 'THB', label: 'THB' },
        { value: 'SGD', label: 'SGD' },
    ];

    const statusOptions = [
        { value: 'pending', label: 'Pending' },
        { value: 'approved', label: 'Approved' },
        { value: 'rejected', label: 'Rejected' },
        { value: 'processing', label: 'Processing' },
        { value: 'completed', label: 'Completed' },
        { value: 'failed', label: 'Failed' },
    ];

    return (
        <FilterWrapper
            isOpen={isOpen}
            onOpenChange={onOpenChange}
            onFiltersChange={onFiltersChange}
            currentFilters={filters}
            defaultFilters={defaultDepositFilterState}
            title="Deposit Request Filter"
            subtitle="Filter deposit requests by status, currency, date range, and other criteria."
        >
            <SortFilter
                title="Username"
                value={usernameSort}
                onChange={handleSortChange}
                ascLabel="From A-Z"
                descLabel="From Z-A"
            />

            <DropdownFilter
                title="Talent Type/Name"
                options={talentTypeOptions}
                selectedValue={filters.deposit_type}
                onChange={(value) => handleDropdownChange('deposit_type', value)}
                placeholder="Select talent type"
            />

            <DropdownFilter
                title="Deposit Method"
                options={depositMethodOptions}
                selectedValue={filters.gateway_id}
                onChange={(value) => handleDropdownChange('gateway_id', value)}
                placeholder="Select deposit method"
            />

            <MultiSelectFilter
                title="Currency"
                options={currencyOptions}
                selectedValues={currencySelections}
                onChange={handleCurrencyChange}
                columns={4}
            />

            <DateTimeRangeFilter
                label="Date Range"
                from={dateFrom}
                to={dateTo}
                onChange={handleDateRangeChange}
                showTime={true}
            />

            <MultiSelectFilter
                title="Deposit Status"
                options={statusOptions}
                selectedValues={statusSelections}
                onChange={handleStatusChange}
                columns={3}
            />
        </FilterWrapper>
    );
}
