'use client';

import { useEffect, useState } from 'react';
import { DropdownFilter, DateTimeRangeFilter } from '../FilterComponents';
import FilterWrapper from '../FilterWrapper';
import { fetchWithdrawals } from '@/data/api/Payment/withdrawalTable';
import { WithdrawalRequestFilterState } from '@/lib/store/slices/tableSlices/Payment/withdrawalRequestTableSlice';

export const defaultWithdrawalRequestFilterState: WithdrawalRequestFilterState = {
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
    search_risk_flags: undefined,
    user_id: undefined,
    affiliate_code: undefined,
    reference_number: undefined,
    withdrawal_type: undefined,
};

interface WithdrawalRequestFilterPanelProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onFiltersChange: (filters: WithdrawalRequestFilterState) => void;
    currentFilters: WithdrawalRequestFilterState;
}

export default function WithdrawalRequestFilterPanel({
    isOpen,
    onOpenChange,
    onFiltersChange,
    currentFilters,
}: WithdrawalRequestFilterPanelProps) {
    const [filters, setFilters] = useState<WithdrawalRequestFilterState>(currentFilters);
    const [currencyOptions, setCurrencyOptions] = useState<{ value: string; label: string }[]>([]);
    const [affiliateOptions, setAffiliateOptions] = useState<{ value: string; label: string }[]>(
        [],
    );
    const [, setWithdrawalTypeOptions] = useState<{ value: string; label: string }[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        setFilters(currentFilters);
    }, [currentFilters]);

    useEffect(() => {
        const loadFilterOptions = async () => {
            setLoading(true);
            try {
                const data = await fetchWithdrawals({
                    page: 1,
                    page_size: 100,
                });

                if (data && data.withdrawals) {
                    const uniqueCurrencies = [...new Set(data.withdrawals.map((w) => w.currency))];
                    const currencyOpts = uniqueCurrencies.map((currency) => ({
                        value: currency,
                        label: currency,
                    }));

                    const uniqueAffiliates = [
                        ...new Set(data.withdrawals.map((w) => w.affiliate_code).filter(Boolean)),
                    ] as string[];
                    const affiliateOpts = uniqueAffiliates.map((affiliate) => ({
                        value: affiliate,
                        label: affiliate,
                    }));

                    const uniqueTypes = [
                        ...new Set(data.withdrawals.map((w) => w.withdrawal_type)),
                    ];
                    const typeOpts = uniqueTypes.map((type) => ({
                        value: type,
                        label: type
                            .replace(/_/g, ' ')
                            .toLowerCase()
                            .replace(/\b\w/g, (l: string) => l.toUpperCase()),
                    }));

                    setCurrencyOptions(currencyOpts);
                    setAffiliateOptions(affiliateOpts);
                    setWithdrawalTypeOptions(typeOpts);
                }
            } catch (error) {
                console.error('Failed to load filter options:', error);
            } finally {
                setLoading(false);
            }
        };

        if (isOpen && currencyOptions.length === 0) {
            loadFilterOptions();
        }
    }, [isOpen, currencyOptions.length]);

    const updateFilter = (
        key: keyof WithdrawalRequestFilterState,
        value: string | boolean | Date | undefined,
    ) => {
        const updated = { ...filters, [key]: value };
        setFilters(updated);
        onFiltersChange(updated);
    };

    const handleTextChange =
        (key: keyof WithdrawalRequestFilterState) => (e: React.ChangeEvent<HTMLInputElement>) =>
            updateFilter(key, e.target.value || undefined);

    const handleDateRangeChange = (from: Date | undefined, to: Date | undefined) => {
        const updated = { ...filters, date_from: from, date_to: to };
        setFilters(updated);
        onFiltersChange(updated);
    };

    const statusOptions = [
        { value: 'pending', label: 'Pending' },
        { value: 'approved', label: 'Approved' },
        { value: 'rejected', label: 'Rejected' },
        { value: 'processing', label: 'Processing' },
        { value: 'completed', label: 'Completed' },
        { value: 'failed', label: 'Failed' },
    ];

    const checkingOptions = [
        { value: 'true', label: 'Yes' },
        { value: 'false', label: 'No' },
    ];

    return (
        <FilterWrapper
            isOpen={isOpen}
            onOpenChange={onOpenChange}
            onFiltersChange={onFiltersChange}
            currentFilters={filters}
            defaultFilters={defaultWithdrawalRequestFilterState}
            title="Withdrawal Request Filter"
            subtitle="Filter withdrawals by status, amount, date range and other criteria."
        >
            {/* Status Filter */}
            <DropdownFilter
                title="Status"
                options={statusOptions}
                selectedValue={filters.status}
                onChange={(value) => updateFilter('status', value)}
                placeholder="Select status"
            />

            {/* Checking Filter */}
            <DropdownFilter
                title="Under Review"
                options={checkingOptions}
                selectedValue={filters.checking?.toString()}
                onChange={(value) =>
                    updateFilter(
                        'checking',
                        value === 'true' ? true : value === 'false' ? false : undefined,
                    )
                }
                placeholder="Select checking status"
            />

            {/* Currency Filter */}
            <DropdownFilter
                title="Currency"
                options={currencyOptions}
                selectedValue={filters.currency}
                onChange={(value) => updateFilter('currency', value)}
                placeholder={loading ? 'Loading...' : 'Select currency'}
            />

            {/* Date Range Filter */}
            <DateTimeRangeFilter
                label="Date Range"
                from={filters.date_from}
                to={filters.date_to}
                onChange={handleDateRangeChange}
                showTime={true}
                placeholder="Select date range"
            />

            {/* Username Search */}
            <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Username</label>
                <input
                    type="text"
                    value={filters.search_username || ''}
                    onChange={handleTextChange('search_username')}
                    placeholder="Search by username"
                    className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
                />
            </div>

            {/* Reference Number Search */}
            <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Reference Number</label>
                <input
                    type="text"
                    value={filters.search_reference || ''}
                    onChange={handleTextChange('search_reference')}
                    placeholder="Search by reference"
                    className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
                />
            </div>

            {/* Affiliate Code Filter */}
            <DropdownFilter
                title="Affiliate Code"
                options={affiliateOptions}
                selectedValue={filters.search_affiliate}
                onChange={(value) => updateFilter('search_affiliate', value)}
                placeholder={loading ? 'Loading...' : 'Select affiliate'}
            />
        </FilterWrapper>
    );
}
