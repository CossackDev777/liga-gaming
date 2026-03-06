"use client";

import { useEffect, useState } from "react";
import { MultiSelectFilter } from "../FilterComponents";
import FilterWrapper, { BaseFilterState } from "../FilterWrapper";

export interface NotificationTemplateFilterState extends BaseFilterState {
  searchTerm: string;
  languages: Record<string, boolean>;
  channels: Record<string, boolean>;
  status: Record<string, boolean>;
  categories: Record<string, boolean>;
  formats: Record<string, boolean>;
  createdFrom?: Date;
  createdTo?: Date;
  statusSort: 'asc' | 'desc' | null;
  createdTimeSort: 'asc' | 'desc' | null;
}

export const defaultNotificationTemplateFilterState: NotificationTemplateFilterState = {
  searchTerm: "",
  languages: {
    en: false,
    zh: false,
    th: false,
    es: false,
    fr: false,
  },
  channels: {
    email: false,
    sms: false,
    push: false,
  },
  status: {
    active: false,
    inactive: false,
  },
  categories: {
    authentication: false,
    security: false,
    profile: false,
    access: false,
  },
  formats: {
    plain: false,
    markdown: false,
    html: false,
  },
  createdFrom: undefined,
  createdTo: undefined,
  statusSort: null,
  createdTimeSort: null,
};

interface NotificationTemplateFilterPanelProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onFiltersChange: (filters: NotificationTemplateFilterState) => void;
  currentFilters: NotificationTemplateFilterState;
}

export default function NotificationTemplateFilterPanel({
  isOpen,
  onOpenChange,
  onFiltersChange,
  currentFilters,
}: NotificationTemplateFilterPanelProps) {
  const [filters, setFilters] = useState<NotificationTemplateFilterState>(currentFilters);

  useEffect(() => {
    setFilters(currentFilters);
  }, [currentFilters]);

  const handleMultiSelectChange = (
    key: keyof Pick<NotificationTemplateFilterState, 'languages' | 'channels' | 'status' | 'categories' | 'formats'>,
    value: string,
    checked: boolean
  ) => {
    const updated = {
      ...filters,
      [key]: {
        ...(filters[key] as Record<string, boolean>),
        [value]: checked,
      },
    };
    setFilters(updated);
    onFiltersChange(updated);
  };

  const languageOptions = [
    { label: "EN", value: "en" },
    { label: "ZH", value: "zh" },
    { label: "TH", value: "th" },
    { label: "ES", value: "es" },
    { label: "FR", value: "fr" },
  ];

  const channelOptions = [
    { label: "Email", value: "email" },
    { label: "SMS", value: "sms" },
    { label: "Push", value: "push" },
  ];

  const statusOptions = [
    { label: "Active", value: "active" },
    { label: "Inactive", value: "inactive" },
  ];

  const categoryOptions = [
    { label: "Authentication", value: "authentication" },
    { label: "Security", value: "security" },
    { label: "Profile", value: "profile" },
    { label: "Access", value: "access" },
  ];

  const formatOptions = [
    { label: "Plain Text", value: "plain" },
    { label: "Markdown", value: "markdown" },
    { label: "HTML", value: "html" },
  ];

  return (
    <FilterWrapper
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      onFiltersChange={onFiltersChange}
      currentFilters={filters}
      defaultFilters={defaultNotificationTemplateFilterState}
      title="Notification Template Filter"
      subtitle="All available notification template filters."
    >
      <MultiSelectFilter
        title="Language"
        options={languageOptions}
        selectedValues={filters.languages}
        onChange={(value, checked) => 
          handleMultiSelectChange('languages', value, checked)
        }
        columns={4}
      />

      <MultiSelectFilter
        title="Channel"
        options={channelOptions}
        selectedValues={filters.channels}
        onChange={(value, checked) => 
          handleMultiSelectChange('channels', value, checked)
        }
      />

      <MultiSelectFilter
        title="Status"
        options={statusOptions}
        selectedValues={filters.status}
        onChange={(value, checked) => 
          handleMultiSelectChange('status', value, checked)
        }
      />

      <MultiSelectFilter
        title="Category"
        options={categoryOptions}
        selectedValues={filters.categories}
        onChange={(value, checked) => 
          handleMultiSelectChange('categories', value, checked)
        }
      />

      <MultiSelectFilter
        title="Content Format"
        options={formatOptions}
        selectedValues={filters.formats}
        onChange={(value, checked) => 
          handleMultiSelectChange('formats', value, checked)
        }
      />
    </FilterWrapper>
  );
}