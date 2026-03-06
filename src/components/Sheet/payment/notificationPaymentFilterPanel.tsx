'use client';

import { useEffect, useState } from 'react';
import { MultiSelectFilter, DropdownFilter } from '../FilterComponents';
import FilterWrapper, { BaseFilterState } from '../FilterWrapper';
import {
    getStaticEventTypeOptions,
    getChannelOptions,
} from '@/data/api/Payment/notificationPaymentTable';

export interface NotificationPaymentFilterState extends BaseFilterState {
    searchTerm: string;
    channel?: string;
    event_type?: string;
    language: Record<string, boolean>;
    status: Record<string, boolean>;
}

export const defaultNotificationPaymentFilterState: NotificationPaymentFilterState = {
    searchTerm: '',
    channel: undefined,
    event_type: undefined,
    language: {},
    status: {},
};

interface NotificationPaymentFilterPanelProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onFiltersChange: (filters: NotificationPaymentFilterState) => void;
    currentFilters: NotificationPaymentFilterState;
}

export default function NotificationPaymentFilterPanel({
    isOpen,
    onOpenChange,
    onFiltersChange,
    currentFilters,
}: NotificationPaymentFilterPanelProps) {
    const [filters, setFilters] = useState<NotificationPaymentFilterState>(currentFilters);

    useEffect(() => {
        setFilters(currentFilters);
    }, [currentFilters]);

    const handleMultiSelectChange = (
        key: keyof Pick<NotificationPaymentFilterState, 'language' | 'status'>,
        value: string,
        checked: boolean,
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

    const handleDropdownChange = (key: string, value: string | undefined) => {
        const updated = { ...filters, [key]: value };
        setFilters(updated);
        onFiltersChange(updated);
    };

    // Use static options from API
    const channelOptions = getChannelOptions();
    const eventTypeOptions = getStaticEventTypeOptions();

    const languageOptions = [
        { value: 'en-US', label: 'EN' },
        { value: 'zh-CN', label: 'CN' },
        { value: 'th-TH', label: 'TH' },
        { value: 'es-ES', label: 'ES' },
        { value: 'fr-FR', label: 'FR' },
    ];

    const statusOptions = [
        { value: 'active', label: 'Active' },
        { value: 'inactive', label: 'Inactive' },
    ];

    return (
        <FilterWrapper
            isOpen={isOpen}
            onOpenChange={onOpenChange}
            onFiltersChange={onFiltersChange}
            currentFilters={filters}
            defaultFilters={defaultNotificationPaymentFilterState}
            title="Notification Filter"
            subtitle="Filter notification templates by channel, event type, language, and status."
        >
            <DropdownFilter
                title="Channel"
                options={channelOptions}
                selectedValue={filters.channel}
                onChange={(value) => handleDropdownChange('channel', value)}
                placeholder="Select channel"
            />

            <DropdownFilter
                title="Event Type"
                options={eventTypeOptions}
                selectedValue={filters.event_type}
                onChange={(value) => handleDropdownChange('event_type', value)}
                placeholder="Select event type"
            />

            <MultiSelectFilter
                title="Language"
                options={languageOptions}
                selectedValues={filters.language}
                onChange={(value, checked) => handleMultiSelectChange('language', value, checked)}
            />

            <MultiSelectFilter
                title="Status"
                options={statusOptions}
                selectedValues={filters.status}
                onChange={(value, checked) => handleMultiSelectChange('status', value, checked)}
            />
        </FilterWrapper>
    );
}
