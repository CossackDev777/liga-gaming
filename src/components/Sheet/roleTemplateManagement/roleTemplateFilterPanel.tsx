'use client';

import { useEffect, useState } from 'react';
import FilterWrapper, { BaseFilterState } from '../FilterWrapper';

export interface RoleTemplateFilterState extends BaseFilterState {
    searchTerm: string;
}

export const defaultRoleTemplateFilterState: RoleTemplateFilterState = {
    searchTerm: '',
};

interface RoleTemplateFilterPanelProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onFiltersChange: (filters: RoleTemplateFilterState) => void;
    currentFilters: RoleTemplateFilterState;
    availableCreators?: string[];
}

export default function RoleTemplateFilterPanel({
    isOpen,
    onOpenChange,
    onFiltersChange,
    currentFilters,
}: RoleTemplateFilterPanelProps) {
    const [filters, setFilters] = useState<RoleTemplateFilterState>(currentFilters);

    useEffect(() => {
        setFilters(currentFilters);
    }, [currentFilters]);

    return (
        <FilterWrapper
            isOpen={isOpen}
            onOpenChange={onOpenChange}
            onFiltersChange={onFiltersChange}
            currentFilters={filters}
            defaultFilters={defaultRoleTemplateFilterState}
            title="Role Template Management Filter"
            subtitle="Filter templates by categories, risk levels, and other criteria."
        >
            <></>
        </FilterWrapper>
    );
}
