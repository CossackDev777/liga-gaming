import { Label } from "@radix-ui/react-label";
import { useField } from "formik";
import { useState } from "react";

interface TagsSelectFormGroupProps {
    name: string;
    label: string;
    options: { label: string; value: string; color?: string }[];
    placeholder?: string;
    required?: boolean;
}
 

export const TagsSelectFormGroup = ({
  name,
  label,
  options,
  placeholder,
  required = false,
}: TagsSelectFormGroupProps) => {
  const [field, , helpers] = useField(name);
  const [isOpen, setIsOpen] = useState(false);
  const selectedOptions = options.filter((opt) => field.value?.includes(opt.value));

  const handleToggle = (optionValue: string) => {
    const currentValue = field.value || [];
    if (currentValue.includes(optionValue)) {
      helpers.setValue(currentValue.filter((v: string) => v !== optionValue));
    } else {
      helpers.setValue([...currentValue, optionValue]);
    }
  };

  return (
    <div className="space-y-2">
      <Label htmlFor={name} className="text-[#757575] font-medium">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </Label>
      <div className="relative">
        <div
          className="flex items-center justify-between w-full cursor-pointer min-h-[40px] bg-[#fafafa] border border-[#e0e0e0] rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#2463eb] focus:border-transparent"
          onClick={() => setIsOpen(!isOpen)}
        >
          <div className="flex flex-wrap gap-1 flex-1">
            {selectedOptions.length > 0 ? (
              selectedOptions.map((option) => (
                <span
                  key={option.value}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs text-white bg-[#2463EB]"
                >
                  {option.label}
                </span>
              ))
            ) : (
              <span className="text-[#757575]">{placeholder}</span>
            )}
          </div>
          <svg className={`w-4 h-4 transition-transform text-[#757575] ${isOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
        {isOpen && (
          <div className="absolute z-10 w-full mt-1 bg-[#fafafa] border border-[#e0e0e0] rounded-md shadow-lg max-h-60 overflow-y-auto">
            {options.map((option) => (
              <div
                key={option.value}
                className="px-3 py-2 hover:bg-gray-100 cursor-pointer text-sm flex items-center gap-2 text-[#212121]"
                onClick={() => handleToggle(option.value)}
              >
                <div
                  className={`w-4 h-4 border-2 rounded cursor-pointer flex items-center justify-center ${
                    field.value?.includes(option.value) ? "bg-[#2463eb] border-[#2463eb]" : "border-gray-300"
                  }`}
                >
                  {field.value?.includes(option.value) && (
                    <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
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