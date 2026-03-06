"use client";

import { useEffect, useState } from "react";
import { DateTimeRangeFilter, MultiSelectFilter } from "../FilterComponents";
import FilterWrapper, { BaseFilterState } from "../FilterWrapper";
import { AnnouncementLanguageKey, AnnouncementPositionKey, AnnouncementScopeKey, AnnouncementStatusType, AnnouncementTypeKey } from "@/types/announcementTypes";
import { ANNOUNCEMENT_LANGUAGES, ANNOUNCEMENT_POSITIONS, ANNOUNCEMENT_SCOPES, ANNOUNCEMENT_STATUSES, ANNOUNCEMENT_TYPES } from "@/utils/constants/announcement";


export interface AnnouncementFilterState extends BaseFilterState {
  statuses: Record<AnnouncementStatusType, boolean>;
  startDate: number | undefined;
  endDate: number | undefined;
  types: Record<AnnouncementTypeKey, boolean>;
  scopes: Record<AnnouncementScopeKey, boolean>;
  positions: Record<AnnouncementPositionKey, boolean>;
  languages: Record<AnnouncementLanguageKey, boolean>;
}

export const defaultAnnouncementFilterState: AnnouncementFilterState = {
  statuses: {} as Record<AnnouncementStatusType, boolean>,
  startDate: undefined,
  endDate: undefined,
  types: {} as Record<AnnouncementTypeKey, boolean>,
  scopes: {} as Record<AnnouncementScopeKey, boolean>,
  positions: {} as Record<AnnouncementPositionKey, boolean>,
  languages: {en: true} as Record<AnnouncementLanguageKey, boolean>,
  searchTerm: ''
};

const handledAnnouncementStatuses = Object.entries(ANNOUNCEMENT_STATUSES).map(([key, value]) => ({
  label: value,
  value: key,
}));
const handledAnnouncementTypes = Object.entries(ANNOUNCEMENT_TYPES).map(([key, value]) => ({
  label: value,
  value: key,
}));
const handledAnnouncementScopes = Object.entries(ANNOUNCEMENT_SCOPES).map(([key, value]) => ({
  label: value,
  value: key,
}));
const handledAnnouncementPositions = Object.entries(ANNOUNCEMENT_POSITIONS).map(([key, value]) => ({
  label: value,
  value: key,
}));
const handledAnnouncementLanguages = Object.entries(ANNOUNCEMENT_LANGUAGES).map(([key, value]) => ({
  label: value,
  value: key,
}));

interface AnnouncementFilterPanelProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onFiltersChange: (filters: AnnouncementFilterState) => void;
  currentFilters: AnnouncementFilterState;
}

export default function AnnouncementFilterPanel({
  isOpen,
  onOpenChange,
  onFiltersChange,
  currentFilters,
}: AnnouncementFilterPanelProps) {
  const [filters, setFilters] = useState<AnnouncementFilterState>(currentFilters);

  useEffect(() => {
    setFilters(currentFilters);
  }, [currentFilters]);

  const handleMultiSelectChange = (
    key: keyof AnnouncementFilterState,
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
      onOpenChange={onOpenChange}
      onFiltersChange={onFiltersChange}
      currentFilters={filters}
      defaultFilters={defaultAnnouncementFilterState}
      title="Announcement Filter"
      subtitle="All available filters"
    >
      <MultiSelectFilter
        title="Status"
        options={handledAnnouncementStatuses}
        selectedValues={currentFilters.statuses}
        onChange={(value, checked) => handleMultiSelectChange('statuses', value, checked)}
      />
      <DateTimeRangeFilter
        label="Date range"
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
      <MultiSelectFilter
        title="Type"
        options={handledAnnouncementTypes}
        selectedValues={currentFilters.types}
        onChange={(value, checked) => handleMultiSelectChange('types', value, checked)}
      />
      <MultiSelectFilter
        title="Scope"
        options={handledAnnouncementScopes}
        selectedValues={currentFilters.scopes}
        onChange={(value, checked) => handleMultiSelectChange('scopes', value, checked)}
      />
      <MultiSelectFilter
        title="Position"
        options={handledAnnouncementPositions}
        selectedValues={currentFilters.positions}
        onChange={(value, checked) => handleMultiSelectChange('positions', value, checked)}
      />
      <MultiSelectFilter
        title="Language"
        options={handledAnnouncementLanguages}
        selectedValues={currentFilters.languages}
        onChange={(value, checked) => handleMultiSelectChange('languages', value, checked)}
      />
    </FilterWrapper>
  );
}