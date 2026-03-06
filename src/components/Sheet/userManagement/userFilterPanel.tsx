"use client";

import { useEffect, useState } from "react";
import { SortDirection, MultiSelectFilter, SortFilter, DateTimeFilter } from "../FilterComponents";
import FilterWrapper, { BaseFilterState } from "../FilterWrapper";


export interface UserFilterState extends BaseFilterState {
  searchTerm: string;
  usernameSort: SortDirection;
  registrationDate?: Date;
  lastLoginDate?: Date;
  currencies: Record<string, boolean>;
  accountStatus: Record<string, boolean>;
  referral: Record<string, boolean>;
  riskLevel: Record<string, boolean>;
}

export const defaultUserFilterState: UserFilterState = {
  searchTerm: "",
  usernameSort: null,
  registrationDate: undefined,
  lastLoginDate: undefined,
  currencies: { rm: false, th: false, usd: false, sgd: false },
  accountStatus: { active: false, pending: false, inactive: false },
  referral: { referred: false, "not referred": false },
  riskLevel: { a: false, b: false, c: false, d: false, e: false },
};

interface UserFilterPanelProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onFiltersChange: (filters: UserFilterState) => void;
  currentFilters: UserFilterState;
}

export default function UserFilterPanel({
  isOpen,
  onOpenChange,
  onFiltersChange,
  currentFilters,
}: UserFilterPanelProps) {
  const [filters, setFilters] = useState<UserFilterState>(currentFilters);

  useEffect(() => {
    setFilters(currentFilters);
  }, [currentFilters]);

  const updateFilters = (newPartial: Partial<UserFilterState>) => {
    const newFilters = { ...filters, ...newPartial };
    setFilters(newFilters);
    onFiltersChange(newFilters);
  };

  const handleMultiSelectChange = (
    key: keyof Pick<UserFilterState, 'currencies' | 'accountStatus' | 'referral' | 'riskLevel'>,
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

  // Filter options
  const currencyOptions = [
    { label: "RM", value: "rm" },
    { label: "TH", value: "th" },
    { label: "USD", value: "usd" },
    { label: "SGD", value: "sgd" },
  ];

  const accountStatusOptions = [
    { label: "Active", value: "active" },
    { label: "Pending", value: "pending" },
    { label: "Inactive", value: "inactive" },
  ];

  const referralOptions = [
    { label: "Referred", value: "referred" },
    { label: "Not referred", value: "not referred" },
  ];

  const riskLevelOptions = [
    { label: "A", value: "a" },
    { label: "B", value: "b" },
    { label: "C", value: "c" },
    { label: "D", value: "d" },
    { label: "E", value: "e" },
  ];

  return (
    <FilterWrapper
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      onFiltersChange={onFiltersChange}
      currentFilters={filters}
      defaultFilters={defaultUserFilterState}
      title="User Filter"
      subtitle="All available filters"
    >
      <MultiSelectFilter
        title="Currency"
        options={currencyOptions}
        selectedValues={filters.currencies}
        onChange={(value, checked) => 
          handleMultiSelectChange('currencies', value, checked)
        }
      />

      <SortFilter
        title="Username"
        value={filters.usernameSort}
        onChange={(direction) => updateFilters({ usernameSort: direction })}
      />

      <DateTimeFilter
        label="Registration Date"
        value={filters.registrationDate}
        onChange={(date) => updateFilters({ registrationDate: date })}
      />

      <MultiSelectFilter
        title="Account Status"
        options={accountStatusOptions}
        selectedValues={filters.accountStatus}
        onChange={(value, checked) => 
          handleMultiSelectChange('accountStatus', value, checked)
        }
      />

      <MultiSelectFilter
        title="Referral"
        options={referralOptions}
        selectedValues={filters.referral}
        onChange={(value, checked) => 
          handleMultiSelectChange('referral', value, checked)
        }
      />

      <MultiSelectFilter
        title="Risk Level"
        options={riskLevelOptions}
        selectedValues={filters.riskLevel}
        onChange={(value, checked) => 
          handleMultiSelectChange('riskLevel', value, checked)
        }
      />

      <DateTimeFilter
        label="Last Login Time"
        value={filters.lastLoginDate}
        onChange={(date) => updateFilters({ lastLoginDate: date })}
      />
    </FilterWrapper>
  );
}