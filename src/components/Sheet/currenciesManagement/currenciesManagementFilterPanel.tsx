'use client';

import { useEffect, useState } from 'react';
import { MultiSelectDropdownFilter, MultiSelectFilter } from '../FilterComponents';
import FilterWrapper, { BaseFilterState } from '../FilterWrapper';
import { useTranslations } from 'next-intl';

export interface CurrenciesManagementFilterState extends BaseFilterState {
  searchTerm: string;
  status: Record<string, boolean>;
  currencyType: Record<string, boolean>;
  currencies: Record<string, boolean>;
}

export const defaultCurrenciesManagementFilterState: CurrenciesManagementFilterState = {
  searchTerm: '',
  status: { ACTIVE: false, INACTIVE: false },
  currencyType: { FIAT: false, CRYPTO: false },
  currencies: {
    USD: false,
    EUR: false,
    MYR: false,
    THB: false,
    BTC: false,
    SGD: false,
    ETH: false,
    LTC: false,
    XRP: false,
    ADA: false,
  },
};

interface CurrenciesManagementFilterPanelProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onFiltersChange: (filters: CurrenciesManagementFilterState) => void;
  currentFilters: CurrenciesManagementFilterState;
}

export default function CurrenciesManagementFilterPanel({
  isOpen,
  onOpenChange,
  onFiltersChange,
  currentFilters,
}: CurrenciesManagementFilterPanelProps) {
  const t = useTranslations('CurrenciesManagement.Filter');
  const wordT = useTranslations('CurrenciesManagement.SpecialWords');

  const [filters, setFilters] = useState<CurrenciesManagementFilterState>(currentFilters);

  useEffect(() => {
    setFilters(currentFilters);
  }, [currentFilters]);

  const handleMultiSelectChange = (
    key: keyof Pick<CurrenciesManagementFilterState, 'status' | 'currencyType' | 'currencies'>,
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

  // Filter options
  const currencyOptions = [
    { label: 'USD', value: 'USD' },
    { label: 'EUR', value: 'EUR' },
    { label: 'MYR', value: 'MYR' },
    { label: 'THB', value: 'THB' },
    { label: 'BTC', value: 'BTC' },
    { label: 'SGD', value: 'SGD' },
    { label: 'ETH', value: 'ETH' },
    { label: 'LTC', value: 'LTC' },
    { label: 'XRP', value: 'XRP' },
    { label: 'ADA', value: 'ADA' },
  ];

  const statusOptions = [
    { label: wordT('Status.active'), value: 'ACTIVE' },
    { label: wordT('Status.inactive'), value: 'INACTIVE' },
  ];

  const currencyTypeOptions = [
    { label: wordT('Type.fiat'), value: 'FIAT' },
    { label: wordT('Type.crypto'), value: 'CRYPTO' },
  ];

  return (
    <FilterWrapper
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      onFiltersChange={onFiltersChange}
      currentFilters={filters}
      defaultFilters={defaultCurrenciesManagementFilterState}
      title={t('title')}
      subtitle={t('subtitle')}
    >
      <MultiSelectDropdownFilter
        label={t('currenciesLabel')}
        options={currencyOptions}
        selectedValues={filters.currencies}
        onChange={(value, checked) => handleMultiSelectChange('currencies', value, checked)}
        placeholder={t('currenciesPlaceholder')}
      />

      <MultiSelectFilter
        title={t('statusLabel')}
        options={statusOptions}
        selectedValues={filters.status}
        onChange={(value, checked) => handleMultiSelectChange('status', value, checked)}
      />

      <MultiSelectFilter
        title={t('typeLabel')}
        options={currencyTypeOptions}
        selectedValues={filters.currencyType}
        onChange={(value, checked) => handleMultiSelectChange('currencyType', value, checked)}
      />
    </FilterWrapper>
  );
}
