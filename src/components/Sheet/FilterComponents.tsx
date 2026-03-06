'use client';

import { Calendar } from 'primereact/calendar';
import { InputText } from 'primereact/inputtext';
import { Button as PrimeButton } from 'primereact/button';
import { CalendarIcon, ChevronDown, ChevronUp, Search, X } from 'lucide-react';
import { Popover, PopoverTrigger, PopoverContent } from '@radix-ui/react-popover';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { useState, useRef, useEffect } from 'react';
import { useTranslations } from 'next-intl';

// Multi-select filter component
export interface MultiSelectOption {
    label: string;
    value: string;
}

interface MultiSelectFilterProps {
    title: string;
    options: MultiSelectOption[];
    selectedValues: Record<string, boolean>;
    onChange: (value: string, checked: boolean) => void;
    columns?: number;
}

export function MultiSelectFilter({
    title,
    options,
    selectedValues,
    onChange,
    columns = 2,
}: MultiSelectFilterProps) {
    return (
        <div className="space-y-2">
            <Label className="font-medium">{title}</Label>
            <div
                className="grid gap-2"
                style={{
                    gridTemplateColumns: `repeat(${columns}, 1fr)`,
                }}
            >
                {options.map(({ label, value }) => {
                    const isSelected = selectedValues[value];
                    return (
                        <button
                            key={value}
                            type="button"
                            onClick={() => onChange(value, !isSelected)}
                            className={`flex w-full items-center gap-2 rounded border px-3 py-2 text-sm transition-colors ${
                                isSelected
                                    ? 'border-blue-600 bg-blue-600 text-white'
                                    : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                            } `}
                        >
                            <div
                                className={`flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full border-2 ${isSelected ? 'border-white' : 'border-gray-300'} `}
                            >
                                {isSelected && (
                                    <div className="h-2 w-2 rounded-full bg-white"></div>
                                )}
                            </div>
                            <span className="truncate text-left">{label}</span>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

// Sort filter component
export type SortDirection = 'asc' | 'desc' | null;

interface SortFilterProps {
    title: string;
    value: SortDirection;
    onChange: (direction: SortDirection) => void;
    ascLabel?: string;
    descLabel?: string;
}

export function SortFilter({
    title,
    value,
    onChange,
    ascLabel = 'From A-Z',
    descLabel = 'From Z-A',
}: SortFilterProps) {
    return (
        <div className="space-y-2">
            <Label className="font-medium">{title}</Label>
            <div className="flex gap-2">
                <button
                    type="button"
                    className={`flex flex-1 items-center justify-center gap-2 rounded border px-3 py-2 text-sm transition-colors ${
                        value === 'asc'
                            ? 'border-blue-600 bg-blue-600 text-white'
                            : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                    } `}
                    onClick={() => onChange(value === 'asc' ? null : 'asc')}
                >
                    {ascLabel} <ChevronDown className="ml-2 h-4 w-4" />
                </button>
                <button
                    type="button"
                    className={`flex flex-1 items-center justify-center gap-2 rounded border px-3 py-2 text-sm transition-colors ${
                        value === 'desc'
                            ? 'border-blue-600 bg-blue-600 text-white'
                            : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                    } `}
                    onClick={() => onChange(value === 'desc' ? null : 'desc')}
                >
                    {descLabel} <ChevronUp className="ml-2 h-4 w-4" />
                </button>
            </div>
        </div>
    );
}

// Date/Time filter component
interface DateTimeFilterProps {
    label: string;
    value: Date | undefined;
    onChange: (date: Date | undefined) => void;
    showTime?: boolean;
}

export function DateTimeFilter({ label, value, onChange, showTime = true }: DateTimeFilterProps) {
    const t = useTranslations('FilterComponents');

    const getTime = (date: Date) =>
        `${date.getHours().toString().padStart(2, '0')}:${date
            .getMinutes()
            .toString()
            .padStart(2, '0')}`;

    const setTime = (date: Date, timeStr: string) => {
        const [h, m] = timeStr.split(':').map(Number);
        const newDate = new Date(date);
        newDate.setHours(h, m, 0, 0);
        onChange(newDate);
    };

    const formatDateTime = (date: Date) => {
        const dateStr = `${date.getFullYear()}-${(date.getMonth() + 1)
            .toString()
            .padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}`;

        if (!showTime) return dateStr;

        const timeStr = `${date.getHours().toString().padStart(2, '0')}:${date
            .getMinutes()
            .toString()
            .padStart(2, '0')}`;

        return `${dateStr} ${timeStr}`;
    };

    return (
        <div className="space-y-2">
            <Label className="font-medium">{label}</Label>
            <Popover>
                <PopoverTrigger asChild>
                    <button
                        type="button"
                        className="flex w-full items-center justify-start gap-2 rounded border border-gray-200 bg-white px-3 py-2 text-gray-700 transition-colors hover:border-gray-300"
                    >
                        <CalendarIcon className="h-4 w-4 text-gray-500" />
                        <span className="text-sm">
                            {value
                                ? formatDateTime(value)
                                : showTime
                                  ? t('dateTimePlaceholder')
                                  : t('datePlaceholder')}
                        </span>
                    </button>
                </PopoverTrigger>
                <PopoverContent className="calendar-popover z-10 w-[320px] space-y-4 rounded-md border bg-white p-4">
                    <Calendar
                        value={value}
                        onChange={(e) => {
                            const date = e.value as Date;
                            if (date) {
                                const current = value ?? new Date();
                                if (showTime) {
                                    date.setHours(current.getHours(), current.getMinutes());
                                }
                            }
                            onChange(date);
                        }}
                        inline
                        className="custom-calendar w-full"
                    />
                    {value && showTime && (
                        <>
                            <Label className="block text-sm">Time</Label>
                            <InputText
                                type="time"
                                value={getTime(value)}
                                onChange={(e) => setTime(value, e.target.value)}
                            />
                        </>
                    )}
                    {value && (
                        <PrimeButton
                            outlined
                            className="mt-2 w-full"
                            onClick={() => onChange(undefined)}
                        >
                            <X className="mr-2 h-4 w-4" /> Clear
                        </PrimeButton>
                    )}
                </PopoverContent>
            </Popover>
        </div>
    );
}

// Date/Time range filter component
interface DateTimeRangeFilterProps {
    label: string;
    from: Date | undefined;
    to: Date | undefined;
    onChange: (from: Date | undefined, to: Date | undefined) => void;
    showTime?: boolean;
    placeholder?: string;
}

export function DateTimeRangeFilter({
    label,
    from,
    to,
    onChange,
    showTime = true,
    placeholder,
}: DateTimeRangeFilterProps) {
    const t = useTranslations('FilterComponents');

    const value: (Date | null)[] | undefined = from ? (to ? [from, to] : [from, null]) : undefined;

    const formatDate = (d: Date) =>
        `${d.getFullYear()}-${(d.getMonth() + 1).toString().padStart(2, '0')}-${d
            .getDate()
            .toString()
            .padStart(2, '0')} ${d.getHours().toString().padStart(2, '0')}:${d
            .getMinutes()
            .toString()
            .padStart(2, '0')}`;

    const basePlaceholder = placeholder ?? t('dateRangePlaceholder');
    const displayValue =
        from && to
            ? `${formatDate(from)} - ${formatDate(to)}`
            : from
              ? `${formatDate(from)} - ...`
              : to
                ? `... - ${formatDate(to)}`
                : basePlaceholder;

    const setTime = (target: 'from' | 'to', timeStr: string) => {
        const [h, m] = timeStr.split(':').map(Number);
        if (target === 'from' && from) {
            const newFrom = new Date(from);
            newFrom.setHours(h, m, 0, 0);
            onChange(newFrom, to);
        } else if (target === 'to' && to) {
            const newTo = new Date(to);
            newTo.setHours(h, m, 0, 0);
            onChange(from, newTo);
        }
    };

    const ensureOrder = (a?: Date, b?: Date) => {
        if (a && b && a > b) return [b, a] as const;
        return [a, b] as const;
    };

    return (
        <div className="space-y-2">
            <Label className="font-medium">{label}</Label>
            <Popover>
                <PopoverTrigger asChild>
                    <button
                        type="button"
                        className="flex w-full items-center justify-start gap-2 rounded border border-gray-200 bg-white px-3 py-2 text-left text-gray-700 transition-colors hover:border-gray-300"
                    >
                        <CalendarIcon className="h-4 w-4 text-gray-500" />
                        <span className="line-clamp-1 text-sm">{displayValue}</span>
                    </button>
                </PopoverTrigger>
                <PopoverContent className="calendar-popover z-10 w-[360px] space-y-4 rounded-md border bg-white p-4">
                    <Calendar
                        selectionMode="range"
                        value={value}
                        inline
                        showIcon={false}
                        onChange={(e) => {
                            const val = e.value as Date[] | undefined;
                            if (val && val.length) {
                                const [rawFrom, rawTo] = val;
                                const [nf, nt] = ensureOrder(rawFrom, rawTo);
                                onChange(nf, nt);
                            } else {
                                onChange(undefined, undefined);
                            }
                        }}
                        className="custom-calendar w-full"
                    />
                    {showTime && (from || to) && (
                        <div className="space-y-2">
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <Label className="mb-1 block text-xs">From Time</Label>
                                    <InputText
                                        type="time"
                                        value={
                                            from
                                                ? `${from.getHours().toString().padStart(2, '0')}:${from.getMinutes().toString().padStart(2, '0')}`
                                                : '00:00'
                                        }
                                        onChange={(e) => setTime('from', e.target.value)}
                                        disabled={!from}
                                        className="w-full"
                                    />
                                </div>
                                <div>
                                    <Label className="mb-1 block text-xs">To Time</Label>
                                    <InputText
                                        type="time"
                                        value={
                                            to
                                                ? `${to.getHours().toString().padStart(2, '0')}:${to.getMinutes().toString().padStart(2, '0')}`
                                                : '23:59'
                                        }
                                        onChange={(e) => setTime('to', e.target.value)}
                                        disabled={!to}
                                        className="w-full"
                                    />
                                </div>
                            </div>
                        </div>
                    )}
                    {(from || to) && (
                        <PrimeButton
                            outlined
                            className="mt-2 w-full"
                            onClick={() => onChange(undefined, undefined)}
                        >
                            <X className="mr-2 h-4 w-4" /> Clear Range
                        </PrimeButton>
                    )}
                </PopoverContent>
            </Popover>
        </div>
    );
}

// Range filter component (for numeric ranges)
interface RangeFilterProps {
    label: string;
    minValue: number | undefined;
    maxValue: number | undefined;
    onMinChange: (value: number | undefined) => void;
    onMaxChange: (value: number | undefined) => void;
    placeholder?: string;
    prefix?: string;
    suffix?: string;
}

export function RangeFilter({
    label,
    minValue,
    maxValue,
    onMinChange,
    onMaxChange,
    placeholder = 'Enter value',
}: RangeFilterProps) {
    return (
        <div className="space-y-2">
            <Label className="font-medium">{label}</Label>
            <div className="flex items-center gap-2">
                <div className="flex-1">
                    <InputText
                        type="number"
                        placeholder={`Min ${placeholder.toLowerCase()}`}
                        value={minValue?.toString() || ''}
                        onChange={(e) => {
                            const val = parseFloat(e.target.value);
                            onMinChange(isNaN(val) ? undefined : val);
                        }}
                        className="w-full rounded border border-gray-200 px-3 py-2"
                    />
                </div>
                <span className="text-gray-500">to</span>
                <div className="flex-1">
                    <InputText
                        type="number"
                        placeholder={`Max ${placeholder.toLowerCase()}`}
                        value={maxValue?.toString() || ''}
                        onChange={(e) => {
                            const val = parseFloat(e.target.value);
                            onMaxChange(isNaN(val) ? undefined : val);
                        }}
                        className="w-full rounded border border-gray-200 px-3 py-2"
                    />
                </div>
            </div>
        </div>
    );
}

interface DropdownFilterProps {
    title: string;
    options: MultiSelectOption[];
    selectedValue: string | undefined;
    onChange: (value: string | undefined) => void;
    placeholder?: string;
    allowClear?: boolean;
}

export function DropdownFilter({
    title,
    options,
    selectedValue,
    onChange,
    placeholder = 'Select an option',
    allowClear = true,
}: DropdownFilterProps) {
    return (
        <div className="space-y-2">
            {/* <Label className="font-medium">{title}</Label> */}
            <Label className="font-medium" dangerouslySetInnerHTML={{ __html: title }} />
            <Select
                value={selectedValue || ''}
                onValueChange={(value) => onChange(value === 'clear-selection' ? undefined : value)}
            >
                <SelectTrigger className="w-full rounded border border-gray-200 bg-white px-3 py-2 text-gray-700 transition-colors hover:border-gray-300">
                    <SelectValue placeholder={placeholder} />
                </SelectTrigger>
                <SelectContent className="z-50 rounded border border-gray-200 bg-white shadow-lg">
                    {allowClear && (
                        <SelectItem
                            value="clear-selection"
                            className="cursor-pointer px-3 py-2 hover:bg-gray-50"
                        >
                            <span className="text-gray-500">Clear selection</span>
                        </SelectItem>
                    )}
                    {options.map(({ label, value }) => (
                        <SelectItem
                            key={value}
                            value={value}
                            className="cursor-pointer py-2 pr-3 pl-3 text-gray-700 hover:bg-gray-50 data-[state=checked]:pl-6"
                        >
                            {label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
    );
}

interface SearchFilterProps {
    label: string;
    value: string;
    onChange: (val: string) => void;
}

export function SearchFilter({ label, value, onChange }: SearchFilterProps) {
    const t = useTranslations('FilterComponents');
    return (
        <div className="space-y-2">
            <Label className="font-medium">{label}</Label>
            <div className="relative">
                <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <InputText
                    type="text"
                    className="w-full rounded border border-gray-200 py-2 pr-3 pl-9 text-sm text-gray-800"
                    placeholder={t('searchPlaceholder')}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                />
            </div>
        </div>
    );
}

// Multiple Select Dropdown Filter Component
interface MultiSelectDropdownFilterProps {
    label: string;
    options: { label: string; value: string; color?: string }[];
    selectedValues: Record<string, boolean>;
    onChange: (value: string, checked: boolean) => void;
    placeholder?: string;
    isOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
}

export function MultiSelectDropdownFilter({
    label,
    options,
    selectedValues,
    onChange,
    placeholder = 'Select options...',
    isOpen: externalIsOpen,
    onOpenChange,
}: MultiSelectDropdownFilterProps) {
    const [internalIsOpen, setInternalIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const isOpen = externalIsOpen !== undefined ? externalIsOpen : internalIsOpen;
    const setIsOpen = onOpenChange || setInternalIsOpen;
    const selectedOptions = options.filter((opt) => selectedValues[opt.value]);

    // Handle outside click to close dropdown
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isOpen, setIsOpen]);

    const handleToggle = (optionValue: string) => {
        const isCurrentlySelected = selectedValues[optionValue];
        onChange(optionValue, !isCurrentlySelected);
    };

    return (
        <div className="space-y-2">
            <Label className="font-medium">{label}</Label>
            <div className="relative" ref={dropdownRef}>
                <div
                    className="flex min-h-[40px] w-full cursor-pointer items-center justify-between rounded-md border border-gray-200 bg-white px-3 py-2 transition-colors hover:border-gray-300 focus:border-transparent focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    onClick={() => setIsOpen(!isOpen)}
                >
                    <div className="flex flex-1 flex-wrap gap-1">
                        {selectedOptions.length > 0 ? (
                            selectedOptions.map((option) => (
                                <span
                                    key={option.value}
                                    className="inline-flex items-center gap-1 rounded bg-blue-600 px-2 py-1 text-xs text-white"
                                >
                                    {option.label}
                                </span>
                            ))
                        ) : (
                            <span className="text-gray-500">{placeholder}</span>
                        )}
                    </div>
                    <ChevronDown
                        className={`h-4 w-4 text-gray-500 transition-transform ${
                            isOpen ? 'rotate-180' : ''
                        }`}
                    />
                </div>
                {isOpen && (
                    <div className="absolute z-10 mt-1 max-h-60 w-full overflow-y-auto rounded-md border border-gray-200 bg-white shadow-lg">
                        {options.map((option) => (
                            <div
                                key={option.value}
                                className="flex cursor-pointer items-center gap-2 px-3 py-2 text-sm text-gray-900 hover:bg-gray-50"
                                onClick={() => handleToggle(option.value)}
                            >
                                <div
                                    className={`flex h-4 w-4 cursor-pointer items-center justify-center rounded border-2 transition-colors ${
                                        selectedValues[option.value]
                                            ? 'border-blue-600 bg-blue-600'
                                            : 'border-gray-300 hover:border-gray-400'
                                    }`}
                                >
                                    {selectedValues[option.value] && (
                                        <svg
                                            className="h-3 w-3 text-white"
                                            fill="currentColor"
                                            viewBox="0 0 20 20"
                                        >
                                            <path
                                                fillRule="evenodd"
                                                d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                                clipRule="evenodd"
                                            />
                                        </svg>
                                    )}
                                </div>
                                <span>{option.label}</span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
