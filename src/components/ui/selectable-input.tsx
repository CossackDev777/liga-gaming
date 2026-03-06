import { useState, useRef, useEffect } from 'react';
import { ChevronDown, X } from 'lucide-react';

import { cn } from '@/lib/utils';

type SelectableInputProps = {
    options: string[];
    selectedValues: string[];
    onSelect: (values: string[]) => void;
    placeholder?: string;
    disabled?: boolean;
    className?: string;
};

const SelectableInput = ({
    options,
    selectedValues,
    onSelect,
    placeholder = 'Select items...',
    disabled = false,
    className,
}: SelectableInputProps) => {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleToggle = () => {
        if (!disabled) {
            setIsOpen(!isOpen);
        }
    };

    const handleSelectOption = (option: string) => {
        if (selectedValues.includes(option)) {
            onSelect(selectedValues.filter((v) => v !== option));
        } else {
            onSelect([...selectedValues, option]);
        }
    };

    const handleRemoveValue = (value: string, e: React.MouseEvent) => {
        e.stopPropagation();
        onSelect(selectedValues.filter((v) => v !== value));
    };

    const availableOptions = options.filter((opt) => !selectedValues.includes(opt));

    return (
        <div ref={containerRef} className={cn('relative w-full', className)}>
            <div
                onClick={handleToggle}
                className={cn(
                    'flex min-h-10 w-full cursor-pointer flex-wrap items-center gap-2 rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm transition-colors',
                    'focus-within:border-black focus-within:ring-0',
                    disabled && 'cursor-not-allowed opacity-50',
                    isOpen && 'border-black',
                )}
            >
                {selectedValues.length === 0 ? (
                    <span className="text-gray-400">{placeholder}</span>
                ) : (
                    selectedValues.map((value) => (
                        <div
                            key={value}
                            className="flex items-center gap-1 rounded bg-blue-500 px-2 py-1 text-xs text-white"
                        >
                            <span>{value}</span>
                            <button
                                type="button"
                                onClick={(e) => handleRemoveValue(value, e)}
                                className="rounded hover:bg-blue-600"
                            >
                                <X className="h-3 w-3" />
                            </button>
                        </div>
                    ))
                )}
                <ChevronDown
                    className={cn(
                        'ml-auto h-4 w-4 text-gray-500 transition-transform',
                        isOpen && 'rotate-180',
                    )}
                />
            </div>

            {isOpen && availableOptions.length > 0 && (
                <div className="absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-md border border-gray-200 bg-white shadow-lg">
                    {availableOptions.map((option) => (
                        <div
                            key={option}
                            onClick={() => handleSelectOption(option)}
                            className="cursor-pointer px-3 py-2 text-sm hover:bg-gray-100"
                        >
                            {option}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default SelectableInput;
