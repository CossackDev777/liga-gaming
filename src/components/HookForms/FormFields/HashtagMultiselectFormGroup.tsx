import React, { useState, useRef, useEffect } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { ChevronDown, X } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { FaCheck } from 'react-icons/fa6';

interface Option {
    label: string;
    value: string;
}

interface HashtagMultiselectFormGroupProps {
    name: string;
    label: string;
    options: Option[];
    placeholder?: string;
    required?: boolean;
}

export const HashtagMultiselectFormGroup = ({
    name,
    label,
    options,
    placeholder = 'Select options...',
    required = false,
}: HashtagMultiselectFormGroupProps) => {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const {
        control,
        formState: { errors },
    } = useFormContext();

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
    }, [isOpen]);

    // @ts-expect-error RHF field error indexing by name
    const error: string = errors?.[name]?.message || '';

    return (
        <Controller
            control={control}
            name={name}
            render={({ field }) => {
                const selectedValues: string[] = field.value || [];
                const selectedOptions = options.filter((opt) => selectedValues.includes(opt.value));

                const handleToggle = (optionValue: string) => {
                    const isCurrentlySelected = selectedValues.includes(optionValue);
                    if (isCurrentlySelected) {
                        field.onChange(selectedValues.filter((v) => v !== optionValue));
                    } else {
                        field.onChange([...selectedValues, optionValue]);
                    }
                };

                const handleRemove = (optionValue: string, event: React.MouseEvent) => {
                    event.stopPropagation();
                    field.onChange(selectedValues.filter((v) => v !== optionValue));
                };

                return (
                    <div className="flex w-full flex-col gap-2">
                        <Label htmlFor={name} className="flex gap-1 font-medium text-[#757575]">
                            {label}
                            {required && <span className="text-red-500">*</span>}
                        </Label>
                        <div className="relative" ref={dropdownRef}>
                            <div
                                className="flex min-h-[40px] w-full cursor-pointer items-center justify-between rounded-md border border-[#e0e0e0] bg-[#fafafa] px-3 py-2 transition-colors hover:border-gray-300 focus:border-transparent focus:ring-2 focus:ring-[#2463eb] focus:outline-none"
                                onClick={() => setIsOpen(!isOpen)}
                            >
                                <div className="flex flex-1 flex-wrap gap-1">
                                    {selectedOptions.length > 0 ? (
                                        selectedOptions.map((option) => (
                                            <span
                                                key={option.value}
                                                className="inline-flex items-center gap-1 rounded bg-[#2463eb] px-2 py-1 text-xs text-white"
                                            >
                                                {option.label}
                                                <button
                                                    type="button"
                                                    onClick={(e) => handleRemove(option.value, e)}
                                                    className="ml-1 inline-flex items-center justify-center rounded-full hover:bg-[#1d4fb8] focus:outline-none"
                                                >
                                                    <X className="h-3 w-3" />
                                                </button>
                                            </span>
                                        ))
                                    ) : (
                                        <span className="text-sm">{placeholder}</span>
                                    )}
                                </div>
                                <ChevronDown
                                    className={`h-4 w-4 text-gray-500 transition-transform ${
                                        isOpen ? 'rotate-180' : ''
                                    }`}
                                />
                            </div>
                            {isOpen && (
                                <div className="absolute z-10 mt-1 max-h-60 w-full overflow-y-auto rounded-md border border-[#e0e0e0] bg-white shadow-lg">
                                    {options.map((option) => {
                                        const isSelected = selectedValues.includes(option.value);
                                        return (
                                            <div
                                                key={option.value}
                                                className="flex cursor-pointer items-center gap-2 px-3 py-2 text-sm text-[#212121] hover:bg-[#f0f5ff]"
                                                onClick={() => handleToggle(option.value)}
                                            >
                                                <div
                                                    className={`flex h-4 w-4 cursor-pointer items-center justify-center rounded border-2 transition-colors ${
                                                        isSelected
                                                            ? 'border-[#2463eb] bg-[#2463eb]'
                                                            : 'border-gray-300 hover:border-gray-400'
                                                    }`}
                                                >
                                                    {isSelected && (
                                                        <FaCheck className="size-2 text-white" />
                                                    )}
                                                </div>
                                                <span>{option.label}</span>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                        {error && <div className="text-sm text-red-500">{error}</div>}
                    </div>
                );
            }}
        />
    );
};
