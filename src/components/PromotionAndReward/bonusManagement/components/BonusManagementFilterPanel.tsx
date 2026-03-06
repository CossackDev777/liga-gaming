import { memo } from 'react';

import {
    SortFilter,
    MultiSelectFilter,
    DateTimeRangeFilter,
} from '@/components/Sheet/FilterComponents';
import { BonusManagementFilterState } from '@/types/bonusManagementTypes';
import FilterWrapper from '@/components/Sheet/FilterWrapper';
import {
    BONUS_STATUS_OPTIONS,
    PROMOTION_TYPE_OPTIONS,
    BONUS_TYPE_OPTIONS,
    CURRENCY_OPTIONS,
} from '@/components/PromotionAndReward/bonusManagement/constants';

export interface BonusManagementFilterPanelProps {
    isOpen: boolean;
    setIsOpen: (open: boolean) => void;
    onFiltersChange: (filters: BonusManagementFilterState) => void;
    currentFilters: BonusManagementFilterState;
    defaultFilters: BonusManagementFilterState;
}

const BonusManagementFilterPanel = ({
    isOpen,
    setIsOpen,
    onFiltersChange,
    currentFilters,
    defaultFilters,
}: BonusManagementFilterPanelProps) => {
    const handleMultiSelectChange = (
        key: keyof Pick<
            BonusManagementFilterState,
            'statuses' | 'bonusTypes' | 'promotionTypes' | 'currencies'
        >,
        value: string,
        checked: boolean,
    ) => {
        const updated = {
            ...currentFilters,
            [key]: {
                ...(currentFilters[key] as Record<string, boolean>),
                [value]: checked,
            },
        };
        onFiltersChange(updated);
    };

    return (
        <FilterWrapper
            isOpen={isOpen}
            onOpenChange={setIsOpen}
            onFiltersChange={onFiltersChange}
            currentFilters={currentFilters}
            defaultFilters={defaultFilters}
            title="Bonus Management Filter"
            subtitle="All available filters"
        >
            <SortFilter
                title="Username"
                value={currentFilters.usernameSort}
                onChange={(direction) =>
                    onFiltersChange({ ...currentFilters, usernameSort: direction })
                }
                ascLabel="A to Z"
                descLabel="Z to A"
            />
            <MultiSelectFilter
                title="Bonus Status"
                options={BONUS_STATUS_OPTIONS}
                selectedValues={currentFilters.statuses}
                onChange={(value, checked) => handleMultiSelectChange('statuses', value, checked)}
                columns={3}
            />
            <DateTimeRangeFilter
                label="Date Range"
                from={currentFilters.startDate ? new Date(currentFilters.startDate) : undefined}
                to={currentFilters.endDate ? new Date(currentFilters.endDate) : undefined}
                onChange={(from, to) =>
                    onFiltersChange({
                        ...currentFilters,
                        startDate: from ? from.getTime() : null,
                        endDate: to ? to.getTime() : null,
                    })
                }
            />
            <MultiSelectFilter
                title="Promotion Type"
                options={PROMOTION_TYPE_OPTIONS}
                selectedValues={currentFilters.promotionTypes}
                onChange={(value, checked) =>
                    handleMultiSelectChange('promotionTypes', value, checked)
                }
            />
            <MultiSelectFilter
                title="Bonus Type"
                options={BONUS_TYPE_OPTIONS}
                selectedValues={currentFilters.bonusTypes}
                onChange={(value, checked) => handleMultiSelectChange('bonusTypes', value, checked)}
            />
            <MultiSelectFilter
                title="Currency"
                options={CURRENCY_OPTIONS}
                selectedValues={currentFilters.currencies}
                onChange={(value, checked) => handleMultiSelectChange('currencies', value, checked)}
            />
        </FilterWrapper>
    );
};

export default memo(BonusManagementFilterPanel);
