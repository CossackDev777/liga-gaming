"use client";

import FilterWrapper, { BaseFilterState } from "../FilterWrapper";

export const defaultAuditFilterState: BaseFilterState = {
    searchTerm: ''
};
interface Props {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    currentFilters: BaseFilterState;
    onFiltersChange: (filters: BaseFilterState) => void;
}
export type AuditFilterState = BaseFilterState;

export function AuditLogFilterPanel({
    isOpen,
    onOpenChange,
    currentFilters,
    onFiltersChange,
}: Props) {
    return (
        <FilterWrapper
            isOpen={isOpen}
            onOpenChange={onOpenChange}
            onFiltersChange={onFiltersChange}
            currentFilters={currentFilters}
            defaultFilters={defaultAuditFilterState}
            title="Audit Filter"
            subtitle="All available filters"
        >
            <>

            </>
        </FilterWrapper>
    )
}