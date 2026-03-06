'use client';

import { useEffect, useState } from 'react';
import { DropdownFilter, DateTimeRangeFilter } from '../FilterComponents';
import FilterWrapper from '../FilterWrapper';
import { fetchWithdrawals } from '@/data/api/Payment/withdrawalTable';
import { fetchDeposits } from '@/data/api/Payment/depositTable';
import { WithdrawalReportsFilterState } from '@/lib/store/slices/tableSlices/Payment/withdrawalReportsTableSlice';
import { DepositReportsFilterState } from '@/lib/store/slices/tableSlices/Payment/depositReportsTableSlice';

export const defaultWithdrawalReportsFilterState: WithdrawalReportsFilterState = {
    searchTerm: '',
    date_from: undefined,
    date_to: undefined,
    currency: undefined,
    username: undefined,
    affiliate_code: undefined,
    bank_name: undefined,
    account_name: undefined,
    account_number: undefined,
    approver: undefined,
    transaction_type: undefined,
};

export const defaultDepositReportsFilterState: DepositReportsFilterState = {
    searchTerm: '',
    status: undefined,
    currency: undefined,
    deposit_type: undefined,
    date_from: undefined,
    date_to: undefined,
    search_username: undefined,
    search_affiliate: undefined,
    search_reference: undefined,
    gateway_id: undefined,
    sort_by: undefined,
    sort_order: undefined,
};

interface ReportsFilterPanelProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onFiltersChange: (filters: WithdrawalReportsFilterState | DepositReportsFilterState) => void;
    withdrawalFilters: WithdrawalReportsFilterState;
    depositFilters: DepositReportsFilterState;
    activeTab: 'deposit' | 'withdrawal';
}

export default function ReportsFilterPanel({
    isOpen,
    onOpenChange,
    onFiltersChange,
    withdrawalFilters,
    depositFilters,
    activeTab,
}: ReportsFilterPanelProps) {
    const [localWithdrawalFilters, setLocalWithdrawalFilters] =
        useState<WithdrawalReportsFilterState>(withdrawalFilters);
    const [localDepositFilters, setLocalDepositFilters] =
        useState<DepositReportsFilterState>(depositFilters);
    const [currencyOptions, setCurrencyOptions] = useState<{ value: string; label: string }[]>([]);
    const [affiliateOptions, setAffiliateOptions] = useState<{ value: string; label: string }[]>(
        [],
    );
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        setLocalWithdrawalFilters(withdrawalFilters);
    }, [withdrawalFilters]);

    useEffect(() => {
        setLocalDepositFilters(depositFilters);
    }, [depositFilters]);

    useEffect(() => {
        const loadFilterOptions = async () => {
            setLoading(true);
            try {
                if (activeTab === 'withdrawal') {
                    const data = await fetchWithdrawals({
                        page: 1,
                        page_size: 100,
                    });

                    if (data && data.withdrawals) {
                        const uniqueCurrencies = [
                            ...new Set(data.withdrawals.map((w) => w.currency)),
                        ];
                        const currencyOpts = uniqueCurrencies.map((currency) => ({
                            value: currency,
                            label: currency,
                        }));

                        const uniqueAffiliates = [
                            ...new Set(
                                data.withdrawals.map((w) => w.affiliate_code).filter(Boolean),
                            ),
                        ] as string[];
                        const affiliateOpts = uniqueAffiliates.map((affiliate) => ({
                            value: affiliate,
                            label: affiliate,
                        }));

                        setCurrencyOptions(currencyOpts);
                        setAffiliateOptions(affiliateOpts);
                    }
                } else {
                    const data = await fetchDeposits({
                        page: 1,
                        page_size: 100,
                    });

                    if (data && data.deposits) {
                        const uniqueCurrencies = [...new Set(data.deposits.map((d) => d.currency))];
                        const currencyOpts = uniqueCurrencies.map((currency) => ({
                            value: currency,
                            label: currency,
                        }));

                        setCurrencyOptions(currencyOpts);
                    }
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
    }, [isOpen, currencyOptions.length, activeTab]);

    const updateWithdrawalFilter = (
        key: keyof WithdrawalReportsFilterState,
        value: string | boolean | Date | undefined,
    ) => {
        const updated = { ...localWithdrawalFilters, [key]: value };
        setLocalWithdrawalFilters(updated);
        onFiltersChange(updated);
    };

    const updateDepositFilter = (
        key: keyof DepositReportsFilterState,
        value: string | number | boolean | Date | undefined,
    ) => {
        const updated = { ...localDepositFilters, [key]: value };
        setLocalDepositFilters(updated);
        onFiltersChange(updated);
    };

    const handleWithdrawalTextChange =
        (key: keyof WithdrawalReportsFilterState) => (e: React.ChangeEvent<HTMLInputElement>) =>
            updateWithdrawalFilter(key, e.target.value || undefined);

    const handleDepositTextChange =
        (key: keyof DepositReportsFilterState) => (e: React.ChangeEvent<HTMLInputElement>) =>
            updateDepositFilter(key, e.target.value || undefined);

    const handleWithdrawalDateRangeChange = (from: Date | undefined, to: Date | undefined) => {
        const updated = { ...localWithdrawalFilters, date_from: from, date_to: to };
        setLocalWithdrawalFilters(updated);
        onFiltersChange(updated);
    };

    const handleDepositDateRangeChange = (from: Date | undefined, to: Date | undefined) => {
        const updated = {
            ...localDepositFilters,
            date_from: from ? Math.floor(from.getTime() / 1000) : undefined,
            date_to: to ? Math.floor(to.getTime() / 1000) : undefined,
        };
        setLocalDepositFilters(updated);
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

    const depositTypeOptions = [
        { value: 'manual', label: 'Manual' },
        { value: 'gateway', label: 'Gateway' },
        { value: 'crypto', label: 'Crypto' },
    ];

    const transactionTypeOptions = [
        { value: 'manual', label: 'Manual' },
        { value: 'gateway', label: 'Gateway' },
    ];

    if (activeTab === 'withdrawal') {
        return (
            <FilterWrapper
                isOpen={isOpen}
                onOpenChange={onOpenChange}
                onFiltersChange={onFiltersChange}
                currentFilters={localWithdrawalFilters}
                defaultFilters={defaultWithdrawalReportsFilterState}
                title="Withdrawal Reports Filter"
                subtitle="Filter withdrawal reports by date, currency, user and other criteria."
            >
                {/* Date Range Filter */}
                <DateTimeRangeFilter
                    label="Date Range"
                    from={localWithdrawalFilters.date_from}
                    to={localWithdrawalFilters.date_to}
                    onChange={handleWithdrawalDateRangeChange}
                    showTime={true}
                    placeholder="Select date range"
                />

                {/* Currency Filter */}
                <DropdownFilter
                    title="Currency"
                    options={currencyOptions}
                    selectedValue={localWithdrawalFilters.currency}
                    onChange={(value) => updateWithdrawalFilter('currency', value)}
                    placeholder={loading ? 'Loading...' : 'Select currency'}
                />

                {/* Username Search */}
                <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Username</label>
                    <input
                        type="text"
                        value={localWithdrawalFilters.username || ''}
                        onChange={handleWithdrawalTextChange('username')}
                        placeholder="Search by username"
                        className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
                    />
                </div>

                {/* Affiliate Code Filter */}
                <DropdownFilter
                    title="Affiliate Code"
                    options={affiliateOptions}
                    selectedValue={localWithdrawalFilters.affiliate_code}
                    onChange={(value) => updateWithdrawalFilter('affiliate_code', value)}
                    placeholder={loading ? 'Loading...' : 'Select affiliate'}
                />

                {/* Bank Name Search */}
                <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Bank Name</label>
                    <input
                        type="text"
                        value={localWithdrawalFilters.bank_name || ''}
                        onChange={handleWithdrawalTextChange('bank_name')}
                        placeholder="Search by bank name"
                        className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
                    />
                </div>

                {/* Account Name Search */}
                <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Account Name</label>
                    <input
                        type="text"
                        value={localWithdrawalFilters.account_name || ''}
                        onChange={handleWithdrawalTextChange('account_name')}
                        placeholder="Search by account name"
                        className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
                    />
                </div>

                {/* Transaction Type Filter */}
                <DropdownFilter
                    title="Transaction Type"
                    options={transactionTypeOptions}
                    selectedValue={localWithdrawalFilters.transaction_type}
                    onChange={(value) => updateWithdrawalFilter('transaction_type', value)}
                    placeholder="Select type"
                />

                {/* Approver Search */}
                <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Approved By</label>
                    <input
                        type="text"
                        value={localWithdrawalFilters.approver || ''}
                        onChange={handleWithdrawalTextChange('approver')}
                        placeholder="Search by approver"
                        className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
                    />
                </div>
            </FilterWrapper>
        );
    }

    return (
        <FilterWrapper
            isOpen={isOpen}
            onOpenChange={onOpenChange}
            onFiltersChange={onFiltersChange}
            currentFilters={localDepositFilters}
            defaultFilters={defaultDepositReportsFilterState}
            title="Deposit Reports Filter"
            subtitle="Filter deposit reports by status, date, currency and other criteria."
        >
            {/* Status Filter */}
            <DropdownFilter
                title="Status"
                options={statusOptions}
                selectedValue={localDepositFilters.status}
                onChange={(value) => updateDepositFilter('status', value)}
                placeholder="Select status"
            />

            {/* Date Range Filter */}
            <DateTimeRangeFilter
                label="Date Range"
                from={
                    localDepositFilters.date_from
                        ? new Date(localDepositFilters.date_from * 1000)
                        : undefined
                }
                to={
                    localDepositFilters.date_to
                        ? new Date(localDepositFilters.date_to * 1000)
                        : undefined
                }
                onChange={handleDepositDateRangeChange}
                showTime={true}
                placeholder="Select date range"
            />

            {/* Currency Filter */}
            <DropdownFilter
                title="Currency"
                options={currencyOptions}
                selectedValue={localDepositFilters.currency}
                onChange={(value) => updateDepositFilter('currency', value)}
                placeholder={loading ? 'Loading...' : 'Select currency'}
            />

            {/* Deposit Type Filter */}
            <DropdownFilter
                title="Deposit Type"
                options={depositTypeOptions}
                selectedValue={localDepositFilters.deposit_type}
                onChange={(value) => updateDepositFilter('deposit_type', value)}
                placeholder="Select deposit type"
            />

            {/* Username Search */}
            <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Username</label>
                <input
                    type="text"
                    value={localDepositFilters.search_username || ''}
                    onChange={handleDepositTextChange('search_username')}
                    placeholder="Search by username"
                    className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
                />
            </div>

            {/* Affiliate Search */}
            <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Affiliate Code</label>
                <input
                    type="text"
                    value={localDepositFilters.search_affiliate || ''}
                    onChange={handleDepositTextChange('search_affiliate')}
                    placeholder="Search by affiliate code"
                    className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
                />
            </div>

            {/* Reference Search */}
            <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Reference Number</label>
                <input
                    type="text"
                    value={localDepositFilters.search_reference || ''}
                    onChange={handleDepositTextChange('search_reference')}
                    placeholder="Search by reference"
                    className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
                />
            </div>
        </FilterWrapper>
    );
}
