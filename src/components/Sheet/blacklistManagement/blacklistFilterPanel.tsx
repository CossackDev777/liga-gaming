import { memo } from 'react';

import { MultiSelectFilter, DateTimeRangeFilter } from '@/components/Sheet/FilterComponents';
import {
    ActionRestrictionType,
    BlacklistFilterState,
    BlacklistFilterPanelProps,
} from '@/types/blacklistManagementTypes';
import FilterWrapper from '@/components/Sheet/FilterWrapper';
import { ACTION_RESTRICTIONS, ACTION_RESTRICTION_LABELS } from '@/utils/constants/blacklist';

export const defaultBlacklistFilterState: BlacklistFilterState = {
    searchTerm: '',
    actionRestrictions: {},
    startDate: undefined,
    endDate: undefined,
};

const handledActionRestrictions = ACTION_RESTRICTIONS.map((restriction: ActionRestrictionType) => ({
    label: ACTION_RESTRICTION_LABELS[restriction],
    value: restriction,
}));

const BlacklistFilterPanel = ({
    isOpen,
    setIsOpen,
    onFiltersChange,
    currentFilters,
}: BlacklistFilterPanelProps) => {
    const handleMultiSelectChange = (
        key: keyof Pick<BlacklistFilterState, 'actionRestrictions'>,
        value: string,
        checked: boolean,
    ) => {
        const updated = {
            ...currentFilters,
            [key]: {
                ...((currentFilters[key] as Record<string, boolean>) || {}),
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
            defaultFilters={defaultBlacklistFilterState}
            title="Blacklist Filter"
            subtitle="All available filters"
        >
            <MultiSelectFilter
                title="Action Restrictions"
                options={handledActionRestrictions}
                selectedValues={currentFilters.actionRestrictions || {}}
                onChange={(value, checked) =>
                    handleMultiSelectChange('actionRestrictions', value, checked)
                }
            />
            <DateTimeRangeFilter
                label="Date Range"
                from={currentFilters.startDate ? new Date(currentFilters.startDate) : undefined}
                to={currentFilters.endDate ? new Date(currentFilters.endDate) : undefined}
                onChange={(from, to) =>
                    onFiltersChange({
                        ...currentFilters,
                        startDate: from ? from.getTime() : undefined,
                        endDate: to ? to.getTime() : undefined,
                    })
                }
            />
        </FilterWrapper>
    );
};

export default memo(BlacklistFilterPanel);
