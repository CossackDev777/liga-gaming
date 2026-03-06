'use client';

import { useEffect, useState } from 'react';
import { DateTimeRangeFilter, MultiSelectDropdownFilter } from '../FilterComponents';
import FilterWrapper, { BaseFilterState } from '../FilterWrapper';
import { useTranslations } from 'next-intl';

export interface TransactionManagementFilterState extends BaseFilterState {
  searchTerm: string;
  dateFrom?: string;
  dateTo?: string;
  currencies: Record<string, boolean>;
  transactionType: Record<string, boolean>;
  statuses: Record<string, boolean>;
  walletType: Record<string, boolean>;
}

export const defaultTransactionManagementFilterState: TransactionManagementFilterState = {
  searchTerm: '',
  dateFrom: undefined,
  dateTo: undefined,
  currencies: { MYR: false, USD: false, SGD: false, EUR: false },
  transactionType: {
    DEPOSIT: false,
    WITHDRAWAL: false,
    BET: false,
    WIN: false,
    ADJUSTMENT: false,
    TRANSFER: false,
    BONUS: false,
    REFUND: false,
  },
  statuses: {
    PENDING: false,
    PROCESSING: false,
    COMPLETED: false,
    FAILED: false,
    CANCELLED: false,
  },
  walletType: {
    MAIN: false,
    BONUS: false,
  },
};

interface TransactionManagementFilterPanelProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onFiltersChange: (filters: TransactionManagementFilterState) => void;
  currentFilters: TransactionManagementFilterState;
}

export default function TransactionManagementFilterPanel({
  isOpen,
  onOpenChange,
  onFiltersChange,
  currentFilters,
}: TransactionManagementFilterPanelProps) {
  const t = useTranslations('TransactionManagement.Filter');
  const wordT = useTranslations('TransactionManagement.SpecialWords');

  const [filters, setFilters] = useState<TransactionManagementFilterState>(currentFilters);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  useEffect(() => {
    setFilters(currentFilters);
  }, [currentFilters]);

  useEffect(() => {
    if (!isOpen) {
      setOpenDropdown(null);
    }
  }, [isOpen]);

  const updateFilters = (newPartial: Partial<TransactionManagementFilterState>) => {
    setOpenDropdown(null);
    const newFilters = { ...filters, ...newPartial };
    setFilters(newFilters);
    onFiltersChange(newFilters);
  };

  const handleMultiSelectChange = (
    key: keyof Pick<
      TransactionManagementFilterState,
      'currencies' | 'transactionType' | 'statuses' | 'walletType'
    >,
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
    { label: 'MYR', value: 'MYR' },
    { label: 'EUR', value: 'EUR' },
    { label: 'USD', value: 'USD' },
    { label: 'SGD', value: 'SGD' },
  ];

  const transactionTypeOptions = [
    { label: wordT('Type.deposit'), value: 'DEPOSIT' },
    { label: wordT('Type.withdrawal'), value: 'WITHDRAWAL' },
    { label: wordT('Type.bet'), value: 'BET' },
    { label: wordT('Type.win'), value: 'WIN' },
    { label: wordT('Type.adjustment'), value: 'ADJUSTMENT' },
    { label: wordT('Type.transfer'), value: 'TRANSFER' },
    { label: wordT('Type.bonus'), value: 'BONUS' },
    { label: wordT('Type.refund'), value: 'REFUND' },
  ];

  const statusOptions = [
    { label: wordT('Status.pending'), value: 'PENDING' },
    { label: wordT('Status.processing'), value: 'PROCESSING' },
    { label: wordT('Status.completed'), value: 'COMPLETED' },
    { label: wordT('Status.failed'), value: 'FAILED' },
    { label: wordT('Status.cancelled'), value: 'CANCELLED' },
  ];

  const walletTypeOptions = [
    { label: wordT('WalletType.main'), value: 'MAIN' },
    { label: wordT('WalletType.bonus'), value: 'BONUS' },
  ];

  return (
    <FilterWrapper
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      onFiltersChange={onFiltersChange}
      currentFilters={filters}
      defaultFilters={defaultTransactionManagementFilterState}
      title={t('title')}
      subtitle={t('subtitle')}
    >
      <DateTimeRangeFilter
        label={t('dateLabel')}
        from={filters.dateFrom ? new Date(filters.dateFrom) : undefined}
        to={filters.dateTo ? new Date(filters.dateTo) : undefined}
        onChange={(from, to) =>
          updateFilters({
            dateFrom: from ? from.toISOString() : undefined,
            dateTo: to ? to.toISOString() : undefined,
          })
        }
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
        label={t('transactionTypeLabel')}
        options={transactionTypeOptions}
        selectedValues={filters.transactionType}
        onChange={(value, checked) => handleMultiSelectChange('transactionType', value, checked)}
        placeholder={t('transactionTypePlaceholder')}
        isOpen={openDropdown === 'transactionType'}
        onOpenChange={(isOpen) => handleDropdownOpenChange('transactionType', isOpen)}
      />

      <MultiSelectDropdownFilter
        label={t('statusLabel')}
        options={statusOptions}
        selectedValues={filters.statuses}
        onChange={(value, checked) => handleMultiSelectChange('statuses', value, checked)}
        placeholder={t('statusPlaceholder')}
        isOpen={openDropdown === 'statuses'}
        onOpenChange={(isOpen) => handleDropdownOpenChange('statuses', isOpen)}
      />

      <MultiSelectDropdownFilter
        label={t('walletTypeLabel')}
        options={walletTypeOptions}
        selectedValues={filters.walletType}
        onChange={(value, checked) => handleMultiSelectChange('walletType', value, checked)}
        placeholder={t('walletTypePlaceholder')}
        isOpen={openDropdown === 'walletType'}
        onOpenChange={(isOpen) => handleDropdownOpenChange('walletType', isOpen)}
      />
    </FilterWrapper>
  );
}
