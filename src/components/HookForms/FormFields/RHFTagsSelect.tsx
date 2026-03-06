import { Label } from '@radix-ui/react-label';
import { useState } from 'react';

interface RHFTagsSelectProps {
    name: string;
    label?: string;
    options: { label: string; value: string; color?: string }[];
    placeholder?: string;
    required?: boolean;
    value: string[];
    onChange: (value: string[]) => void;
}

export const RHFTagsSelect = ({
    name,
    label,
    options,
    placeholder,
    required = false,
    value = [],
    onChange,
}: RHFTagsSelectProps) => {
    const [isOpen, setIsOpen] = useState(false);
    const selectedOptions = options.filter((opt) => value?.includes(opt.value));

    const handleToggle = (optionValue: string) => {
        const currentValue = value || [];
        if (currentValue.includes(optionValue)) {
            onChange(currentValue.filter((v: string) => v !== optionValue));
        } else {
            onChange([...currentValue, optionValue]);
        }
    };

    return (
        <div className="space-y-2">
            {label && (
                <Label htmlFor={name} className="font-medium text-[#757575]">
                    {label}
                    {required && <span className="ml-1 text-red-500">*</span>}
                </Label>
            )}
            <div className="relative">
                <div
                    className={`flex w-full cursor-pointer items-center justify-between rounded-md border border-[#e0e0e0] bg-[#fafafa] px-3 focus:border-transparent focus:ring-2 focus:ring-[#2463eb] focus:outline-none ${
                        selectedOptions.length > 0 ? 'min-h-[40px] py-2' : 'h-[40px]'
                    }`}
                    onClick={() => setIsOpen(!isOpen)}
                >
                    <div className="flex flex-1 flex-wrap gap-1">
                        {selectedOptions.length > 0 ? (
                            selectedOptions.map((option) => (
                                <span
                                    key={option.value}
                                    className="inline-flex items-center gap-1 rounded bg-[#2463EB] px-2 py-1 text-xs text-white"
                                >
                                    {option.label}
                                </span>
                            ))
                        ) : (
                            <span className="text-sm text-[#757575]">{placeholder}</span>
                        )}
                    </div>
                    <svg
                        className={`h-4 w-4 flex-shrink-0 text-[#757575] transition-transform ${isOpen ? 'rotate-180' : ''}`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M19 9l-7 7-7-7"
                        />
                    </svg>
                </div>
                {isOpen && (
                    <div className="absolute z-10 mt-1 max-h-60 w-full overflow-y-auto rounded-md border border-[#e0e0e0] bg-[#fafafa] shadow-lg">
                        {options.map((option) => (
                            <div
                                key={option.value}
                                className="flex cursor-pointer items-center gap-2 px-3 py-2 text-sm text-[#212121] hover:bg-gray-100"
                                onClick={() => handleToggle(option.value)}
                            >
                                <div
                                    className={`flex h-4 w-4 cursor-pointer items-center justify-center rounded border-2 ${
                                        value?.includes(option.value)
                                            ? 'border-[#2463eb] bg-[#2463eb]'
                                            : 'border-gray-300'
                                    }`}
                                >
                                    {value?.includes(option.value) && (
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
};
