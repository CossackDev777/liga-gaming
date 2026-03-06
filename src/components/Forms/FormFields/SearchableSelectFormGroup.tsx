import { useField } from "formik";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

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
  placeholder = "Select an option",
  required = false,
  disabled = false,
  debounceMs = 300,
}: SearchableSelectFormGroupProps) => {
  const [field, meta, helpers] = useField(name);
  const [inputValue, setInputValue] = useState("");
  const [selectedOptionLabel, setSelectedOptionLabel] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [isDebouncing, setIsDebouncing] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const debounceTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Debounced search function
  const debouncedSearch = useCallback(
    (query: string) => {
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }
      setIsDebouncing(true);
      debounceTimeoutRef.current = setTimeout(() => {
        onSearch(query);
        setIsDebouncing(false);
      }, debounceMs);
    },
    [onSearch, debounceMs],
  );

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
        setIsDebouncing(false);
      }
    };
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Unified function to clear field
  const clearField = useCallback(() => {
    helpers.setValue("");
    setSelectedOptionLabel("");
    setInputValue("");
  }, [helpers]);

  // Update selectedOptionLabel when field value changes
  useEffect(() => {
    const selected = options.find((opt) => opt.value === field.value);
    if (selected) {
      setSelectedOptionLabel(selected.label);
    } else if (!field.value) {
      setSelectedOptionLabel("");
    }
  }, [field.value, options]);

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = e.target.value;
      setInputValue(val);
      if (val === "") {
        clearField();
      } else {
        debouncedSearch(val);
      }

      setIsOpen(true);
    },
    [clearField, debouncedSearch],
  );

  const handleSelect = useCallback(
    (option: Option) => {
      helpers.setValue(option.value);
      setSelectedOptionLabel(option.label);
      setInputValue(option.label);
      setIsOpen(false);
    },
    [helpers],
  );

  const handleFocus = useCallback(() => {
    if (selectedOptionLabel && !inputValue) {
      setInputValue(selectedOptionLabel);
    }
    setIsOpen(true);
  }, [selectedOptionLabel, inputValue]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      } else if (e.key === "Enter" && options.length === 1) {
        handleSelect(options[0]);
        e.preventDefault();
      }
    },
    [options, handleSelect],
  );

  const displayedInputValue = useMemo(() => {
    return isOpen ? inputValue : selectedOptionLabel;
  }, [isOpen, inputValue, selectedOptionLabel]);

  return (
    <div className="space-y-2" ref={wrapperRef}>
      <Label htmlFor={name} className="font-medium text-[#757575]">
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </Label>

      <div className="relative">
        <Input
          id={name}
          type="text"
          value={displayedInputValue}
          placeholder={placeholder}
          onChange={handleInputChange}
          onFocus={handleFocus}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          className="focus:ring-primary border-stroke bg-[#fafafa] text-[#212121] focus:border-transparent focus:ring-2 focus:outline-none"
          autoComplete="off"
        />

        {isOpen && (
          <ul className="border-stroke absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md border bg-white shadow-md">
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
                  onClick={() => handleSelect(option)}
                  className="cursor-pointer px-4 py-2 text-sm hover:bg-blue-100"
                >
                  {option.label}
                </li>
              ))
            )}
          </ul>
        )}
      </div>

      {meta.touched && meta.error && (
        <div className="text-sm text-red-500">{meta.error}</div>
      )}
    </div>
  );
};
