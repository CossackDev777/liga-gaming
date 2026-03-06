'use client';

import { useEffect, useState } from 'react';
import { MultiSelectFilter, DropdownFilter } from '../FilterComponents';
import FilterWrapper, { BaseFilterState } from '../FilterWrapper';

export interface GatewayFilterState extends BaseFilterState {
    searchTerm: string;
    selectedProvider?: string;
    selectedCurrency?: string;
    selectedStatus?: string;
    types: Record<string, boolean>;
}

export const defaultGatewayFilterState: GatewayFilterState = {
    searchTerm: '',
    selectedProvider: undefined,
    selectedCurrency: undefined,
    selectedStatus: undefined,
    types: {},
};

interface GatewayFilterPanelProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onFiltersChange: (filters: GatewayFilterState) => void;
    currentFilters: GatewayFilterState;
}

export default function GatewayFilterPanel({
    isOpen,
    onOpenChange,
    onFiltersChange,
    currentFilters,
}: GatewayFilterPanelProps) {
    const [filters, setFilters] = useState<GatewayFilterState>(currentFilters);

    useEffect(() => {
        setFilters(currentFilters);
    }, [currentFilters]);

    const handleMultiSelectChange = (
        key: keyof Pick<GatewayFilterState, 'types'>,
        value: string,
        checked: boolean,
    ) => {
        const updated = {
            ...filters,
            [key]: {
                ...(filters[key] as Record<string, boolean>),
                [value]: checked,
            },
        };
        setFilters(updated);
        onFiltersChange(updated);
    };

    const handleDropdownChange = (key: string, value: string | undefined) => {
        const updated = { ...filters, [key]: value };
        setFilters(updated);
        onFiltersChange(updated);
    };

    const providerOptions = [
        { value: 'stripe', label: 'Stripe' },
        { value: 'paypal', label: 'PayPal' },
        { value: 'fpx', label: 'FPX Malaysia' },
        { value: 'promptpay', label: 'PromptPay' },
        { value: 'binance_pay', label: 'Binance Pay' },
        { value: 'coinbase', label: 'Coinbase Commerce' },
        { value: 'crypto_com', label: 'Crypto.com Pay' },
    ];

    const currencyOptions = [
        { value: 'USD', label: 'USD' },
        { value: 'EUR', label: 'EUR' },
        { value: 'GBP', label: 'GBP' },
        { value: 'MYR', label: 'MYR' },
        { value: 'THB', label: 'THB' },
        { value: 'SGD', label: 'SGD' },
        { value: 'AUD', label: 'AUD' },
        { value: 'JPY', label: 'JPY' },
        { value: 'BTC', label: 'BTC' },
        { value: 'ETH', label: 'ETH' },
        { value: 'USDT', label: 'USDT' },
        { value: 'USDC', label: 'USDC' },
        { value: 'BNB', label: 'BNB' },
    ];

    const statusOptions = [
        { value: 'active', label: 'Active' },
        { value: 'inactive', label: 'Inactive' },
        { value: 'maintenance', label: 'Maintenance' },
    ];

    const typeOptions = [
        { value: 'fiat', label: 'Fiat' },
        { value: 'crypto', label: 'Crypto' },
    ];

    return (
        <FilterWrapper
            isOpen={isOpen}
            onOpenChange={onOpenChange}
            onFiltersChange={onFiltersChange}
            currentFilters={filters}
            defaultFilters={defaultGatewayFilterState}
            title="Gateway Filter"
            subtitle="Filter gateways by status, provider, currency, and other criteria."
        >
            <DropdownFilter
                title="Provider"
                options={providerOptions}
                selectedValue={filters.selectedProvider}
                onChange={(value) => handleDropdownChange('selectedProvider', value)}
                placeholder="Select provider"
            />

            <DropdownFilter
                title="Currency"
                options={currencyOptions}
                selectedValue={filters.selectedCurrency}
                onChange={(value) => handleDropdownChange('selectedCurrency', value)}
                placeholder="Select currency"
            />

            <DropdownFilter
                title="Status"
                options={statusOptions}
                selectedValue={filters.selectedStatus}
                onChange={(value) => handleDropdownChange('selectedStatus', value)}
                placeholder="Select status"
            />

            <MultiSelectFilter
                title="Type"
                options={typeOptions}
                selectedValues={filters.types}
                onChange={(value, checked) => handleMultiSelectChange('types', value, checked)}
            />
        </FilterWrapper>
    );
}
