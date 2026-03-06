import Image from 'next/image';
import { useField } from 'formik';
import { X } from 'lucide-react';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';

interface Option {
  label: string;
  value: string;
}

interface MultiSelectFormFieldProps {
  name: string;
  label: string;
  options: Option[];
  flags?: Record<string, string>;
  placeholder?: string;
  required?: boolean;
}

export const MultiSelectFormField = ({
  name,
  label,
  options,
  flags,
  placeholder,
  required = false,
}: MultiSelectFormFieldProps) => {
  const [field, meta, helpers] = useField<string[]>({ name });

  const handleSelect = (value: string) => {
    if (!field.value.includes(value)) {
      helpers.setValue([...field.value, value]);
    }
  };

  const handleRemove = (value: string) => {
    helpers.setValue(field.value.filter((v) => v !== value));
  };

  return (
    <div className="space-y-4">
      <Label className="font-medium text-[#757575]">
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </Label>

      <Select onValueChange={handleSelect}>
        <SelectTrigger className="w-full border-[#e0e0e0] bg-[#fafafa] px-5 py-3.5 text-[#212121] focus:border-transparent focus:ring-2 focus:ring-[#2463eb] focus:outline-none">
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>

        <SelectContent className="border-[#e0e0e0] bg-[#fafafa] text-[#212121] shadow-md">
          {options.map((option) => (
            <SelectItem
              key={option.value}
              value={option.value}
              disabled={field.value.includes(option.value)}
              className="cursor-pointer rounded-md px-2 py-2 hover:bg-[#f0f5ff]"
            >
              <span className="flex items-center gap-2">
                {flags && (
                  <Image
                    src={flags[option.value]}
                    alt={option.label}
                    width={20}
                    height={14}
                    className="h-[14px] w-5"
                  />
                )}
                <span>{option.label}</span>
              </span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <div className="space-y-2">
        {field.value.map((value) => {
          const label = options.find((c) => c.value === value)?.label ?? value;
          return (
            <div
              key={value}
              className="flex items-center justify-between rounded-md border-2 border-[#2463eb] bg-white px-4 py-2"
            >
              <span className="flex items-center gap-2 font-medium text-[#2463eb]">
                {flags && (
                  <Image
                    src={flags[value]}
                    alt={label}
                    width={20}
                    height={14}
                    className="h-[14px] w-5"
                  />
                )}
                {label}
              </span>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 text-[#2463eb] hover:text-[#2463eb]/80"
                onClick={() => handleRemove(value)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          );
        })}
      </div>

      {meta.touched && meta.error && <div className="text-sm text-red-500">{meta.error}</div>}
    </div>
  );
};
