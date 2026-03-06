import { ReactNode, memo } from 'react';
import { useField } from 'formik';
import { Checkbox } from 'primereact/checkbox';

import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { Label } from '@/components/ui/label';

type Option = {
  value: string;
  label: string;
  subLabel?: string;
};

type MultiSelectPopoverProps = {
  name: string;
  options: Option[];
  title?: string;
  selected?: string;
  chipColor?: string;
  selectedChipStyles?: string;
  required?: boolean;
  selectable?: boolean;
  triggerLabel?: ReactNode;
  onSelect?: (arg: string) => void;
  renderChip?: (option: Option) => ReactNode;
  disabled?: boolean;
};

const DynamicMultiSelectForm = ({
  name,
  options,
  title,
  required = false,
  triggerLabel = '+',
  renderChip,
  selectable = false,
  onSelect,
  selected,
  chipColor = 'bg-blue-50',
  selectedChipStyles = 'bg-blue-50',
  disabled = false,
}: MultiSelectPopoverProps) => {
  const [field, , helpers] = useField<string[]>({ name });
  const added = field.value || [];

  const toggleValue = (value: string) => {
    const updated = added.includes(value) ? added.filter((v) => v !== value) : [...added, value];

    helpers.setValue(updated);
  };

  const removeValue = (value: string) => {
    const updated = added.filter((v) => v !== value);
    helpers.setValue(updated);
  };

  return (
    <div className="flex flex-col gap-2">
      {title && (
        <Label htmlFor={name} className="text-[#757575] font-medium">
          {title} {required && <span className="text-red-500">*</span>}
        </Label>
      )}
      <div className="flex flex-wrap items-center gap-2">
        {added.map((val) => {
          const option = options.find((opt) => opt.value === val);
          if (!option) return null;
          const isSelected = selected === val;

          return (
            <div
              key={option.value}
              className={cn(
                chipColor,
                'flex cursor-pointer items-center gap-1 rounded-md border border-neutral-200 px-3 py-2 text-sm text-neutral-700',
                { [selectedChipStyles]: selectable && isSelected },
              )}
              onClick={selectable ? () => onSelect?.(option.value) : undefined}
            >
              {renderChip ? (
                renderChip(option)
              ) : (
                <div className="flex items-center gap-2">
                  {option.subLabel && (
                    <span className="text-xs text-gray-500">{option.subLabel}</span>
                  )}
                  <span className="font-medium">{option.label}</span>
                  {!disabled && (
                    <span
                      onClick={() => removeValue(option.value)}
                      className="relative ml-1 flex h-4 w-4 cursor-pointer items-center justify-center rounded-full bg-blue-200 hover:bg-blue-300"
                    >
                      <span className="absolute h-[2px] w-2 rotate-45 bg-blue-700"></span>
                      <span className="absolute h-[2px] w-2 -rotate-45 bg-blue-700"></span>
                    </span>
                  )}
                </div>
              )}
            </div>
          );
        })}
        <Popover>
          <PopoverTrigger asChild>
            {!disabled && (
              <Button
                type="button"
                variant="default"
                className="h-9 w-9 rounded-md bg-blue-600 text-white"
              >
                {triggerLabel}
              </Button>
            )}
          </PopoverTrigger>
          <PopoverContent className="w-56 bg-white p-0">
            <div className="divide-y divide-gray-200">
              {options.map((option) => {
                return (
                  <label
                    htmlFor={option.value}
                    key={option.value}
                    className="flex items-center justify-between px-3 py-2"
                  >
                    <div className="flex flex-col">
                      {option.subLabel && (
                        <span className="text-xs text-gray-500">{option.subLabel}</span>
                      )}
                      <span className="text-sm">{option.label}</span>
                    </div>
                    <Checkbox
                      inputId={option.value}
                      value={option.value}
                      checked={added.includes(option.value)}
                      onChange={() => toggleValue(option.value)}
                    />
                  </label>
                );
              })}
            </div>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );
};

export default memo(DynamicMultiSelectForm);
