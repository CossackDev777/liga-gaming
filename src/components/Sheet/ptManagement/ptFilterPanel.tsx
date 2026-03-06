"use client";

import { useEffect, useState } from "react";
import FilterWrapper, { BaseFilterState } from "../FilterWrapper";


export interface PtFilterState extends BaseFilterState {
  types: Record<string, boolean>;
  status: Record<string, boolean>;
}

export const defaultPtFilterState: PtFilterState = {
  types: { master: false, whitelabel: false, subwhitelabel: false },
  status: { active: false, inactive: false },
  searchTerm: ''
};

interface PtFilterPanelProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onFiltersChange: (filters: PtFilterState) => void;
  currentFilters: PtFilterState;
}

export default function PtFilterPanel({
  isOpen,
  onOpenChange,
  onFiltersChange,
  currentFilters,
}: PtFilterPanelProps) {
  const [filters, setFilters] = useState<PtFilterState>(currentFilters);

  useEffect(() => {
    setFilters(currentFilters);
  }, [currentFilters]);

  return (
    <FilterWrapper
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      onFiltersChange={onFiltersChange}
      currentFilters={filters}
      defaultFilters={defaultPtFilterState}
      title="Pt Filter"
      subtitle="All available filters"
    >
      <></>
    </FilterWrapper>
  );
}