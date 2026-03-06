'use client';

import { useEffect, useState } from 'react';
import FilterWrapper, { BaseFilterState } from '../FilterWrapper';

export interface PermissionTemplateFilterState extends BaseFilterState {
    searchTerm: string;
}

export const defaultPermissionTemplateFilterState: PermissionTemplateFilterState = {
    searchTerm: '',
};

interface PermissionTemplateFilterPanelProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onFiltersChange: (filters: PermissionTemplateFilterState) => void;
    currentFilters: PermissionTemplateFilterState;
    availableCreators?: string[];
}

export default function PermissionTemplateFilterPanel({
    isOpen,
    onOpenChange,
    onFiltersChange,
    currentFilters,
}: PermissionTemplateFilterPanelProps) {
    const [filters, setFilters] = useState<PermissionTemplateFilterState>(currentFilters);

    useEffect(() => {
        setFilters(currentFilters);
    }, [currentFilters]);

    return (
        <FilterWrapper
            isOpen={isOpen}
            onOpenChange={onOpenChange}
            onFiltersChange={onFiltersChange}
            currentFilters={filters}
            defaultFilters={defaultPermissionTemplateFilterState}
            title="Permission Template Filter"
            subtitle="Filter templates by categories, risk levels, and other criteria."
        >
            <></>
        </FilterWrapper>
    );
}
