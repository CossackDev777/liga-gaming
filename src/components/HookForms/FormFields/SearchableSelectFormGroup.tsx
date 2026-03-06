import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useFormContext, Controller } from 'react-hook-form';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { useDebounce } from '@/hooks/useDebounce';
import { useClickOutside } from '@/hooks/useOutsideClick';

interface Option {
    label: string;
    value: string;
}

interface SearchableSelectFormGroupProps {
    name: string;
    label: string;
    options: Option[];
    onSearch: (query: string) => void;
    loading?: boolean;
    placeholder?: string;
    required?: boolean;
    disabled?: boolean;
    debounceMs?: number;
}

export const SearchableSelectFormGroup = ({
    name,
    label,
    options,
    onSearch,
    loading = false,
    placeholder = 'Select an option',
    required = false,
    disabled = false,
    debounceMs = 300,
}: SearchableSelectFormGroupProps) => {
    const {
        control,
        formState: { errors },
        watch,
    } = useFormContext();

    const [inputValue, setInputValue] = useState('');
    const [isOpen, setIsOpen] = useState(false);
    const [highlightedIndex, setHighlightedIndex] = useState(-1);
    const [isDebouncing, setIsDebouncing] = useState(false);

    const optionRefs = useRef<(HTMLLIElement | null)[]>([]);
    const fieldValue = watch(name);

    // Get selected option label from field value
    const selectedOption = useMemo(
        () => options.find((opt) => opt.value === fieldValue),
        [options, fieldValue],
    );

    // Debounced search using custom hook
    const debouncedSearch = useDebounce((query: string) => {
        onSearch(query);
        setIsDebouncing(false);
    }, debounceMs);

    // Handle outside click to close dropdown
    const wrapperRef = useClickOutside<HTMLDivElement>(() => {
        setIsOpen(false);
        setHighlightedIndex(-1);
    });

    // Sync input value with selected option when not focused
    useEffect(() => {
        if (!isOpen && selectedOption) {
            setInputValue(selectedOption.label);
        } else if (!isOpen && !fieldValue) {
            setInputValue('');
        }
    }, [isOpen, selectedOption, fieldValue]);

    // Reset highlighted index when options change
    useEffect(() => {
        setHighlightedIndex(-1);
    }, [options]);

    // Scroll highlighted item into view
    useEffect(() => {
        if (highlightedIndex >= 0 && optionRefs.current[highlightedIndex]) {
            optionRefs.current[highlightedIndex]?.scrollIntoView({
                behavior: 'smooth',
                block: 'nearest',
            });
        }
    }, [highlightedIndex]);

    const error = (errors[name]?.message as string) || '';

    const handleInputChange = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>, onChange: (value: string) => void) => {
            const val = e.target.value;
            setInputValue(val);

            if (val === '') {
                onChange('');
                setIsDebouncing(false);
            } else {
                setIsDebouncing(true);
                debouncedSearch(val);
            }

            if (!isOpen) setIsOpen(true);
        },
        [debouncedSearch, isOpen],
    );

    const handleSelect = useCallback((option: Option, onChange: (value: string) => void) => {
        onChange(option.value);
        setInputValue(option.label);
        setIsOpen(false);
        setHighlightedIndex(-1);
    }, []);

    const handleFocus = useCallback(() => {
        if (selectedOption && !inputValue) {
            setInputValue(selectedOption.label);
        }
        setIsOpen(true);
    }, [selectedOption, inputValue]);

    const handleKeyDown = useCallback(
        (e: React.KeyboardEvent<HTMLInputElement>, onChange: (value: string) => void) => {
            if (!isOpen) return;

            switch (e.key) {
                case 'Escape':
                    setIsOpen(false);
                    setHighlightedIndex(-1);
                    break;
                case 'Enter':
                    e.preventDefault();
                    if (highlightedIndex >= 0 && options[highlightedIndex]) {
                        handleSelect(options[highlightedIndex], onChange);
                    } else if (options.length === 1) {
                        handleSelect(options[0], onChange);
                    }
                    break;
                case 'ArrowDown':
                    e.preventDefault();
                    setHighlightedIndex((prev) => (prev < options.length - 1 ? prev + 1 : prev));
                    break;
                case 'ArrowUp':
                    e.preventDefault();
                    setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : -1));
                    break;
            }
        },
        [isOpen, highlightedIndex, options, handleSelect],
    );

    const displayValue = isOpen ? inputValue : selectedOption?.label || '';

    return (
        <div className="space-y-2" ref={wrapperRef}>
            <Label htmlFor={name} className="font-medium text-[#757575]">
                {label}
                {required && <span className="ml-1 text-red-500">*</span>}
            </Label>

            <Controller
                name={name}
                control={control}
                render={({ field }) => (
                    <div className="relative">
                        <Input
                            id={name}
                            type="text"
                            value={displayValue}
                            placeholder={placeholder}
                            onChange={(e) => handleInputChange(e, field.onChange)}
                            onFocus={handleFocus}
                            onKeyDown={(e) => handleKeyDown(e, field.onChange)}
                            disabled={disabled}
                            className="focus:ring-primary border-stroke bg-[#fafafa] text-[#212121] focus:border-transparent focus:ring-2 focus:outline-none"
                            autoComplete="off"
                            role="combobox"
                            aria-expanded={isOpen}
                            aria-controls={`${name}-listbox`}
                            aria-autocomplete="list"
                        />

                        {isOpen && (
                            <ul
                                id={`${name}-listbox`}
                                role="listbox"
                                className="border-stroke absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md border bg-white shadow-md"
                            >
                                {loading || isDebouncing ? (
                                    <li className="px-4 py-2 text-sm text-gray-500">Loading...</li>
                                ) : !inputValue ? (
                                    <li className="px-4 py-2 text-sm text-gray-500">
                                        Start typing...
                                    </li>
                                ) : options.length === 0 ? (
                                    <li className="px-4 py-2 text-sm text-gray-500">
                                        No results found
                                    </li>
                                ) : (
                                    options.map((option, index) => (
                                        <li
                                            key={`${option.value}-${index}`}
                                            ref={(el) => {
                                                optionRefs.current[index] = el;
                                            }}
                                            role="option"
                                            aria-selected={option.value === fieldValue}
                                            onClick={() => handleSelect(option, field.onChange)}
                                            className={`cursor-pointer px-4 py-2 text-sm ${
                                                index === highlightedIndex
                                                    ? 'bg-blue-100'
                                                    : 'hover:bg-gray-100'
                                            } ${
                                                option.value === fieldValue ? 'font-semibold' : ''
                                            }`}
                                        >
                                            {option.label}
                                        </li>
                                    ))
                                )}
                            </ul>
                        )}
                    </div>
                )}
            />

            {error && <div className="text-sm text-red-500">{error}</div>}
        </div>
    );
};
