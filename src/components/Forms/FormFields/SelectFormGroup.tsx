import { ReactNode } from 'react';
import Image from 'next/image';
import { ErrorMessage, useField } from 'formik';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectTrigger,
    SelectValue,
    SelectContent,
    SelectItem,
} from "@/components/ui/select";

interface Option {
    label: string;
    value: string;
}

interface SelectFormGroupProps {
  name: string;
  label: string;
  icon?: ReactNode;
  options: Option[];
  placeholder?: string;
  currencyFlags?: Record<string, string>;
  required?: boolean;
  disabled?: boolean;
  onChange?: (value: string) => void;
  addClassName?: string;
}

export const SelectFormGroup = ({
  name,
  label,
  icon,
  options,
  placeholder = 'Select an option',
  currencyFlags,
  required = false,
  disabled = false,
  onChange,
  addClassName,
}: SelectFormGroupProps) => {
    const [field, , helpers] = useField(name);

    const handleChange = (val: string) => {
        helpers.setValue(val);
        if (onChange) {
            onChange(val);
        }
    };

  return (
    <div className={`space-y-2 ${addClassName}`}>
      <Label htmlFor={name} className="flex gap-1 font-medium text-[#757575]">
        {icon}
        {label}
        {required && <span className="text-red-500">*</span>}
      </Label>

            <Select
                value={typeof field.value === "string" ? field.value : ""}
                onValueChange={handleChange}
                disabled={disabled}
            >
                <SelectTrigger
                    id={name}
                    className={`${addClassName} w-full bg-[#fafafa] border-[#e0e0e0] text-[#212121] focus:outline-none focus:ring-2 focus:ring-[#2463eb] focus:border-transparent ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
                >
                    <SelectValue placeholder={placeholder} />
                </SelectTrigger>

                <SelectContent className="bg-[#fafafa] border-[#e0e0e0] text-[#212121] ">
                    {options.length === 0 ? (
                        <SelectItem disabled value="loading">
                            Loading...
                        </SelectItem>
                    ) : (
                        options.map(({ label, value }) => (
                            <SelectItem key={value} value={value}>
                                <span className="flex items-center gap-2">
                                    {currencyFlags && <Image src={currencyFlags[label]} alt={label} width={20} height={20} className="w-5 h-5" />}
                                    <span>{label}</span>
                                </span>
                            </SelectItem>
                        ))
                    )}
                </SelectContent>
            </Select>
            <ErrorMessage name={name} component="div" className="text-red-500 text-sm" />
        </div>
    );
};
