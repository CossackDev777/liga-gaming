"use client";

import { useEffect, useState } from "react";
import FilterWrapper, { BaseFilterState } from "../FilterWrapper";


export interface ThemeFilterState extends BaseFilterState {
  types: Record<string, boolean>;
  status: Record<string, boolean>;
}

export const defaultThemeFilterState: ThemeFilterState = {
  types: { master: false, whitelabel: false, subwhitelabel: false },
  status: { active: false, inactive: false },
  searchTerm: ''
};

interface ThemeFilterPanelProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onFiltersChange: (filters: ThemeFilterState) => void;
  currentFilters: ThemeFilterState;
}

export default function ThemeFilterPanel({
  isOpen,
  onOpenChange,
  onFiltersChange,
  currentFilters,
}: ThemeFilterPanelProps) {
  const [filters, setFilters] = useState<ThemeFilterState>(currentFilters);

  useEffect(() => {
    setFilters(currentFilters);
  }, [currentFilters]);

  return (
    <FilterWrapper
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      onFiltersChange={onFiltersChange}
      currentFilters={filters}
      defaultFilters={defaultThemeFilterState}
      title="Theme Filter"
      subtitle="All available filters"
    >
        <>
        </>
    </FilterWrapper>
  );
}