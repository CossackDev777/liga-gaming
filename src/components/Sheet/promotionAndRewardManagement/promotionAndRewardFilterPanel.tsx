import { useState, memo } from 'react';

import {
    SearchFilter,
    MultiSelectFilter,
    DateTimeRangeFilter,
} from '@/components/Sheet/FilterComponents';
import {
    PromotionStatusType,
    PromotionAndRewardFilterState,
    PromotionAndRewardFilterPanelProps,
    PromotionCategoryKey,
} from '@/types/promotionManagementTypes';
import FilterWrapper from '@/components/Sheet/FilterWrapper';
import { PROMOTION_STATUSES, PROMOTION_TYPES } from '@/utils/constants/promotion';
import { useDebounce } from '@/hooks/useDebounce';
import { capitalizeWords } from '@/utils/textFormattingUtil';

export const defaultPromotionAndRewardFilterState: PromotionAndRewardFilterState = {
    searchTerm: '',
    statuses: {} as Record<PromotionStatusType, boolean>,
    promotionTypes: {} as Record<string, boolean>,
    category: '',
    start_date_from: undefined,
    start_date_to: undefined,
    name: '',
    code: '',
};

const handledPromotionStatuses = PROMOTION_STATUSES.map((status: PromotionStatusType) => ({
    label: capitalizeWords(status),
    value: status,
}));

const handledPromotionTypes = Object.entries(PROMOTION_TYPES).map(([key, value]) => ({
    label: value,
    value: key,
}));

const PromotionAndRewardFilterPanel = ({
    isOpen,
    setIsOpen,
    onFiltersChange,
    currentFilters,
}: PromotionAndRewardFilterPanelProps) => {
    const [localSearchValues, setLocalSearchValues] = useState({
        category: currentFilters.category || '',
        name: currentFilters.name || '',
        code: currentFilters.code || '',
    });

    const debouncedUpdateFilter = useDebounce(
        (key: keyof PromotionAndRewardFilterState, value: string) => {
            onFiltersChange({ ...currentFilters, [key]: value });
        },
        400,
    );

    const handleSearchFilterChange = (key: keyof typeof localSearchValues, value: string) => {
        setLocalSearchValues((prev) => ({ ...prev, [key]: value }));
        debouncedUpdateFilter(key, value);
    };

    const handleMultiSelectChange = (
        key: keyof Pick<PromotionAndRewardFilterState, 'statuses' | 'promotionTypes'>,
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
            defaultFilters={defaultPromotionAndRewardFilterState}
            title="Manual Promotion And Reward Filter"
            subtitle="All available filters"
        >
            <MultiSelectFilter
                title="Status"
                options={handledPromotionStatuses}
                selectedValues={currentFilters.statuses}
                onChange={(value, checked) => handleMultiSelectChange('statuses', value, checked)}
            />
            <MultiSelectFilter
                title="Promotion Type"
                options={handledPromotionTypes}
                selectedValues={currentFilters.promotionTypes}
                onChange={(value, checked) =>
                    handleMultiSelectChange('promotionTypes', value, checked)
                }
            />
            <SearchFilter
                label="Category"
                value={localSearchValues.category}
                onChange={(value) =>
                    handleSearchFilterChange('category', value as PromotionCategoryKey)
                }
            />
            <DateTimeRangeFilter
                label="Start and End Date"
                from={
                    currentFilters.start_date_from
                        ? new Date(currentFilters.start_date_from)
                        : undefined
                }
                to={
                    currentFilters.start_date_to
                        ? new Date(currentFilters.start_date_to)
                        : undefined
                }
                onChange={(from, to) =>
                    onFiltersChange({
                        ...currentFilters,
                        start_date_from: from ? from.getTime() : undefined,
                        start_date_to: to ? to.getTime() : undefined,
                    })
                }
            />
            <SearchFilter
                label="Name"
                value={localSearchValues.name}
                onChange={(value) => handleSearchFilterChange('name', value)}
            />
            <SearchFilter
                label="Code"
                value={localSearchValues.code}
                onChange={(value) => handleSearchFilterChange('code', value)}
            />
        </FilterWrapper>
    );
};

export default memo(PromotionAndRewardFilterPanel);
