'use client';

import { useEffect, useState } from 'react';
import { DateTimeFilter, SearchFilter, MultiSelectDropdownFilter } from '../FilterComponents';
import FilterWrapper, { BaseFilterState } from '../FilterWrapper';
import { useTranslations } from 'next-intl';

export interface WalletAdjustmentFilterState extends BaseFilterState {
    searchTerm: string;
    date?: Date;
    currencies: Record<string, boolean>;
    adjustmentType: Record<string, boolean>;
    searchByUserId: string;
    searchCreatedBy: string;
}

export const defaultWalletAdjustmentFilterState: WalletAdjustmentFilterState = {
    searchTerm: '',
    date: undefined,
    currencies: { myr: false, usd: false, eur: false },
    adjustmentType: { DEPOSIT: false, WITHDRAWAL: false },
    searchByUserId: '',
    searchCreatedBy: '',
};

interface WalletAdjustmentFilterPanelProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onFiltersChange: (filters: WalletAdjustmentFilterState) => void;
    currentFilters: WalletAdjustmentFilterState;
}

export default function WalletAdjustmentFilterPanel({
    isOpen,
    onOpenChange,
    onFiltersChange,
    currentFilters,
}: WalletAdjustmentFilterPanelProps) {
    const t = useTranslations('WalletAdjustment.Filter');
    const wordT = useTranslations('WalletAdjustment.SpecialWords');

    const [filters, setFilters] = useState<WalletAdjustmentFilterState>(currentFilters);
    const [openDropdown, setOpenDropdown] = useState<string | null>(null);

    useEffect(() => {
        setFilters(currentFilters);
    }, [currentFilters]);

    useEffect(() => {
        if (!isOpen) {
            setOpenDropdown(null);
        }
    }, [isOpen]);

    const updateFilters = (newPartial: Partial<WalletAdjustmentFilterState>) => {
        setOpenDropdown(null);
        const newFilters = { ...filters, ...newPartial };
        setFilters(newFilters);
        onFiltersChange(newFilters);
    };

    const handleMultiSelectChange = (
        key: keyof Pick<WalletAdjustmentFilterState, 'currencies' | 'adjustmentType'>,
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

    const handleDropdownOpenChange = (dropdownKey: string, isOpen: boolean) => {
        if (isOpen) {
            setOpenDropdown(dropdownKey);
        } else if (openDropdown === dropdownKey) {
            setOpenDropdown(null);
        }
    };

    // Filter options
    const currencyOptions = [
        { label: 'MYR', value: 'myr' },
        { label: 'EUR', value: 'eur' },
        { label: 'USD', value: 'usd' },
    ];

    const adjustmentTypeOptions = [
        { label: wordT('Type.deposit'), value: 'DEPOSIT' },
        { label: wordT('Type.withdrawal'), value: 'WITHDRAWAL' },
    ];

    return (
        <FilterWrapper
            isOpen={isOpen}
            onOpenChange={onOpenChange}
            onFiltersChange={onFiltersChange}
            currentFilters={filters}
            defaultFilters={defaultWalletAdjustmentFilterState}
            title={t('title')}
            subtitle={t('subtitle')}
        >
            <DateTimeFilter
                label={t('dateLabel')}
                value={filters.date}
                onChange={(date) => updateFilters({ date: date })}
            />

            <MultiSelectDropdownFilter
                label={t('currencyLabel')}
                options={currencyOptions}
                selectedValues={filters.currencies}
                onChange={(value, checked) => handleMultiSelectChange('currencies', value, checked)}
                placeholder={t('currencyPlaceholder')}
                isOpen={openDropdown === 'currencies'}
                onOpenChange={(isOpen) => handleDropdownOpenChange('currencies', isOpen)}
            />

            <MultiSelectDropdownFilter
                label={t('typeLabel')}
                options={adjustmentTypeOptions}
                selectedValues={filters.adjustmentType}
                onChange={(value, checked) =>
                    handleMultiSelectChange('adjustmentType', value, checked)
                }
                placeholder={t('typePlaceholder')}
                isOpen={openDropdown === 'adjustmentType'}
                onOpenChange={(isOpen) => handleDropdownOpenChange('adjustmentType', isOpen)}
            />

            <SearchFilter
                label={t('searchByUserIdLabel')}
                value={filters.searchByUserId}
                onChange={(val) => updateFilters({ searchByUserId: val })}
            />

            <SearchFilter
                label={t('createdByLabel')}
                value={filters.searchCreatedBy}
                onChange={(val) => updateFilters({ searchCreatedBy: val })}
            />
        </FilterWrapper>
    );
}
