'use client';

import { useEffect, useState } from 'react';
import { DropdownFilter } from '../FilterComponents';
import FilterWrapper, { BaseFilterState } from '../FilterWrapper';
import { fetchBankAccounts } from '@/data/api/Payment/bankBookTable';

export interface BankBookRecordFilterState extends BaseFilterState {
    searchTerm: string;
    account_type?: string;
    currency?: string;
    status?: string;
}

export const defaultBankBookRecordFilterState: BankBookRecordFilterState = {
    searchTerm: '',
    account_type: undefined,
    currency: undefined,
    status: undefined,
};

interface BankBookRecordFilterPanelProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onFiltersChange: (filters: BankBookRecordFilterState) => void;
    currentFilters: BankBookRecordFilterState;
    tenantId?: string;
}

export function BankBookRecordFilterPanel({
    isOpen,
    onOpenChange,
    onFiltersChange,
    currentFilters,
    tenantId,
}: BankBookRecordFilterPanelProps) {
    const [filters, setFilters] = useState<BankBookRecordFilterState>(currentFilters);
    const [currencyOptions, setCurrencyOptions] = useState<{ value: string; label: string }[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        setFilters(currentFilters);
    }, [currentFilters]);

    useEffect(() => {
        const loadFilterOptions = async () => {
            if (!tenantId) return;

            setLoading(true);
            try {
                const data = await fetchBankAccounts({ type: 'all' });

                if (data && data.accounts) {
                    const uniqueCurrencies = [
                        ...new Set(data.accounts.map((account) => account.currency)),
                    ];
                    const currencyOpts = uniqueCurrencies.map((currency) => ({
                        value: currency,
                        label: currency,
                    }));

                    setCurrencyOptions(currencyOpts);
                }
            } catch (error) {
                console.error('Failed to load filter options:', error);
            } finally {
                setLoading(false);
            }
        };

        if (isOpen && tenantId && currencyOptions.length === 0) {
            loadFilterOptions();
        }
    }, [isOpen, tenantId, currencyOptions.length]);

    const handleDropdownChange = (key: string, value: string | undefined) => {
        const updated = { ...filters, [key]: value };
        setFilters(updated);
        onFiltersChange(updated);
    };

    const accountTypeOptions = [
        { value: 'bank', label: 'Bank Account' },
        { value: 'gateway', label: 'Payment Gateway' },
    ];

    const statusOptions = [
        { value: 'active', label: 'Active' },
        { value: 'inactive', label: 'Inactive' },
    ];

    return (
        <FilterWrapper
            isOpen={isOpen}
            onOpenChange={onOpenChange}
            onFiltersChange={onFiltersChange}
            currentFilters={filters}
            defaultFilters={defaultBankBookRecordFilterState}
            title="Bank Book Record Filter"
            subtitle="Filter bank accounts and payment gateways by type, currency, and status."
        >
            <DropdownFilter
                title="Account Type"
                options={accountTypeOptions}
                selectedValue={filters.account_type}
                onChange={(value) => handleDropdownChange('account_type', value)}
                placeholder="Select account type"
            />

            <DropdownFilter
                title="Currency"
                options={currencyOptions}
                selectedValue={filters.currency}
                onChange={(value) => handleDropdownChange('currency', value)}
                placeholder={loading ? 'Loading...' : 'Select currency'}
            />

            <DropdownFilter
                title="Status"
                options={statusOptions}
                selectedValue={filters.status}
                onChange={(value) => handleDropdownChange('status', value)}
                placeholder="Select status"
            />
        </FilterWrapper>
    );
}

export interface BankBookSummaryFilterState extends BaseFilterState {
    searchTerm: string;
    period?: string;
    currency?: string;
    account_id?: string;
    date_from?: Date;
    date_to?: Date;
}

export const defaultBankBookSummaryFilterState: BankBookSummaryFilterState = {
    searchTerm: '',
    period: 'month',
    currency: undefined,
    account_id: undefined,
    date_from: undefined,
    date_to: undefined,
};

interface BankBookSummaryFilterPanelProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onFiltersChange: (filters: BankBookSummaryFilterState) => void;
    currentFilters: BankBookSummaryFilterState;
    tenantId?: string;
}

export function BankBookSummaryFilterPanel({
    isOpen,
    onOpenChange,
    onFiltersChange,
    currentFilters,
    tenantId,
}: BankBookSummaryFilterPanelProps) {
    const [filters, setFilters] = useState<BankBookSummaryFilterState>(currentFilters);
    const [currencyOptions, setCurrencyOptions] = useState<{ value: string; label: string }[]>([]);
    const [accountOptions, setAccountOptions] = useState<{ value: string; label: string }[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        setFilters(currentFilters);
    }, [currentFilters]);

    useEffect(() => {
        const loadFilterOptions = async () => {
            if (!tenantId) return;

            setLoading(true);
            try {
                const data = await fetchBankAccounts({ type: 'all' });

                if (data && data.accounts) {
                    const uniqueCurrencies = [
                        ...new Set(data.accounts.map((account) => account.currency)),
                    ];
                    const currencyOpts = uniqueCurrencies.map((currency) => ({
                        value: currency,
                        label: currency,
                    }));

                    const accountOpts = data.accounts.map((account) => ({
                        value: account.account_id,
                        label: account.account_name,
                    }));

                    setCurrencyOptions(currencyOpts);
                    setAccountOptions(accountOpts);
                }
            } catch (error) {
                console.error('Failed to load filter options:', error);
            } finally {
                setLoading(false);
            }
        };

        if (isOpen && tenantId && currencyOptions.length === 0) {
            loadFilterOptions();
        }
    }, [isOpen, tenantId, currencyOptions.length]);

    const handleDropdownChange = (key: string, value: string | undefined) => {
        const updated = { ...filters, [key]: value };
        setFilters(updated);
        onFiltersChange(updated);
    };

    return (
        <FilterWrapper
            isOpen={isOpen}
            onOpenChange={onOpenChange}
            onFiltersChange={onFiltersChange}
            currentFilters={filters}
            defaultFilters={defaultBankBookSummaryFilterState}
            title="Bank Book Summary Filter"
            subtitle="Filter summary by currency and specific accounts."
        >
            <DropdownFilter
                title="Currency"
                options={currencyOptions}
                selectedValue={filters.currency}
                onChange={(value) => handleDropdownChange('currency', value)}
                placeholder={loading ? 'Loading...' : 'Select currency'}
            />

            <DropdownFilter
                title="Account"
                options={accountOptions}
                selectedValue={filters.account_id}
                onChange={(value) => handleDropdownChange('account_id', value)}
                placeholder={loading ? 'Loading...' : 'Select account'}
            />
        </FilterWrapper>
    );
}
