"use client";

import { useEffect, useState } from "react";
import FilterWrapper, { BaseFilterState } from "../FilterWrapper";


export interface AgentFilterState extends BaseFilterState {
  types: Record<string, boolean>;
  status: Record<string, boolean>;
}

export const defaultAgentFilterState: AgentFilterState = {
  types: { master: false, whitelabel: false, subwhitelabel: false },
  status: { active: false, inactive: false },
  searchTerm: ''
};

interface AgentFilterPanelProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onFiltersChange: (filters: AgentFilterState) => void;
  currentFilters: AgentFilterState;
}

export default function AgentFilterPanel({
  isOpen,
  onOpenChange,
  onFiltersChange,
  currentFilters,
}: AgentFilterPanelProps) {
  const [filters, setFilters] = useState<AgentFilterState>(currentFilters);

  useEffect(() => {
    setFilters(currentFilters);
  }, [currentFilters]);

  return (
    <FilterWrapper
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      onFiltersChange={onFiltersChange}
      currentFilters={filters}
      defaultFilters={defaultAgentFilterState}
      title="Agent Filter"
      subtitle="All available filters"
    >
      <></>
    </FilterWrapper>
  );
}