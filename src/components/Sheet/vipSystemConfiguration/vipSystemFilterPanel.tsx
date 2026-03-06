'use client';

import { useEffect, useState } from 'react';
import FilterWrapper, { BaseFilterState } from '../FilterWrapper';

export interface VipSystemFilterState extends BaseFilterState {
    types: Record<string, boolean>;
    status: Record<string, boolean>;
}

export const defaultVipSystemFilterState: VipSystemFilterState = {
    types: { master: false, whitelabel: false, subwhitelabel: false },
    status: { active: false, inactive: false },
    searchTerm: '',
};

interface VipSystemFilterPanelProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onFiltersChange: (filters: VipSystemFilterState) => void;
    currentFilters: VipSystemFilterState;
}

export default function VipSystemFilterPanel({
    isOpen,
    onOpenChange,
    onFiltersChange,
    currentFilters,
}: VipSystemFilterPanelProps) {
    const [filters, setFilters] = useState<VipSystemFilterState>(currentFilters);

    useEffect(() => {
        setFilters(currentFilters);
    }, [currentFilters]);

    return (
        <FilterWrapper
            isOpen={isOpen}
            onOpenChange={onOpenChange}
            onFiltersChange={onFiltersChange}
            currentFilters={filters}
            defaultFilters={defaultVipSystemFilterState}
            title="VipSystem Filter"
            subtitle="All available filters"
        >
            <></>
        </FilterWrapper>
    );
}
