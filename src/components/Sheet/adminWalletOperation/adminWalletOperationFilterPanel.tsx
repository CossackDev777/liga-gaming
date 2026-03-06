'use client';

import { useEffect, useState } from 'react';
import {
  DateTimeRangeFilter,
  MultiSelectDropdownFilter,
  MultiSelectFilter,
} from '../FilterComponents';
import FilterWrapper, { BaseFilterState } from '../FilterWrapper';
import { useTranslations } from 'next-intl';

export interface AdminWalletOperationFilterState extends BaseFilterState {
  searchTerm: string;
  dateFrom?: string;
  dateTo?: string;
  currencies: Record<string, boolean>;
  statuses: Record<string, boolean>;
  directions: Record<string, boolean>;
}

export const defaultAdminWalletOperationFilterState: AdminWalletOperationFilterState = {
  searchTerm: '',
  dateFrom: undefined,
  dateTo: undefined,
  currencies: { MYR: false, USD: false, SGD: false, EUR: false },
  statuses: {
    PENDING: false,
    COMPLETED: false,
    FAILED: false,
  },
  directions: {
    TENANT_TO_ADMIN: false,
    ADMIN_TO_TENANT: false,
  },
};

interface AdminWalletOperationFilterPanelProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onFiltersChange: (filters: AdminWalletOperationFilterState) => void;
  currentFilters: AdminWalletOperationFilterState;
}

export default function AdminWalletOperationFilterPanel({
  isOpen,
  onOpenChange,
  onFiltersChange,
  currentFilters,
}: AdminWalletOperationFilterPanelProps) {
  const t = useTranslations('AdminWalletOperation.Filter');
  const wordT = useTranslations('AdminWalletOperation.SpecialWords');

  const [filters, setFilters] = useState<AdminWalletOperationFilterState>(currentFilters);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  useEffect(() => {
    setFilters(currentFilters);
  }, [currentFilters]);

  useEffect(() => {
    if (!isOpen) {
      setOpenDropdown(null);
    }
  }, [isOpen]);

  const updateFilters = (newPartial: Partial<AdminWalletOperationFilterState>) => {
    setOpenDropdown(null);
    const newFilters = { ...filters, ...newPartial };
    setFilters(newFilters);
    onFiltersChange(newFilters);
  };

  const handleMultiSelectChange = (
    key: keyof Pick<AdminWalletOperationFilterState, 'currencies' | 'directions'>,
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

  const directionOptions = [
    { label: wordT('Direction.tenantToAdmin'), value: 'TENANT_TO_ADMIN' },
    { label: wordT('Direction.adminToTenant'), value: 'ADMIN_TO_TENANT' },
  ];

  return (
    <FilterWrapper
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      onFiltersChange={onFiltersChange}
      currentFilters={filters}
      defaultFilters={defaultAdminWalletOperationFilterState}
      title={t('title')}
      subtitle={t('subtitle')}
    >
      <DateTimeRangeFilter
        label={t('dateRangeLabel')}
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

      <MultiSelectFilter
        title={t('directionLabel')}
        options={directionOptions}
        selectedValues={filters.directions}
        onChange={(value, checked) => handleMultiSelectChange('directions', value, checked)}
      />
    </FilterWrapper>
  );
}
