import { memo } from 'react';

import FilterWrapper from '@/components/Sheet/FilterWrapper';
import { DropdownFilter } from '@/components/Sheet/FilterComponents';
import {
    KycFilterState,
    KycFilterPanelProps,
    KycApplicationStatus,
} from '@/types/kycManagementTypes';
import {
    KYC_STATUSES,
    KYC_STATUS_LABELS,
    CURRENCIES,
    CURRENCY_LABELS,
} from '@/utils/constants/kyc';

export const defaultKycFilterState: KycFilterState = {
    searchTerm: '',
    status: undefined,
    currency: undefined,
};

const handledStatuses = KYC_STATUSES.map((status: KycApplicationStatus) => ({
    label: KYC_STATUS_LABELS[status],
    value: status,
}));

const handledCurrencies = CURRENCIES.map((currency: string) => ({
    label: CURRENCY_LABELS[currency],
    value: currency,
}));

const KycFilterPanel = ({
    isOpen,
    setIsOpen,
    onFiltersChange,
    currentFilters,
}: KycFilterPanelProps) => {
    return (
        <FilterWrapper
            isOpen={isOpen}
            onOpenChange={setIsOpen}
            onFiltersChange={onFiltersChange}
            currentFilters={currentFilters}
            defaultFilters={defaultKycFilterState}
            title="KYC Filter"
            subtitle="All available filters"
        >
            <DropdownFilter
                title="Status"
                options={handledStatuses}
                selectedValue={currentFilters.status}
                onChange={(value) =>
                    onFiltersChange({
                        ...currentFilters,
                        status: value as KycApplicationStatus,
                    })
                }
            />
            <DropdownFilter
                title="Currency"
                options={handledCurrencies}
                selectedValue={currentFilters.currency}
                onChange={(value) =>
                    onFiltersChange({
                        ...currentFilters,
                        currency: value,
                    })
                }
            />
        </FilterWrapper>
    );
};

export default memo(KycFilterPanel);
