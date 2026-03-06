import { ReactNode, memo } from 'react';
import { useController, useFormContext } from 'react-hook-form';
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

type DynamicMultiSelectFormProps = {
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
    showRemoveButton?: boolean;
    disableLastUncheck?: boolean;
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
    showRemoveButton = true,
    disableLastUncheck = false,
}: DynamicMultiSelectFormProps) => {
    const { control } = useFormContext();
    const {
        field,
        fieldState: { error },
    } = useController<Record<string, string[]>>({ name, control });

    const added = field.value || [];

    const toggleValue = (value: string) => {
        // Prevent unchecking the last item if disableLastUncheck is true
        if (disableLastUncheck && added.includes(value) && added.length === 1) {
            return;
        }

        const updated = added.includes(value)
            ? added.filter((v: string) => v !== value)
            : [...added, value];

        field.onChange(updated);
    };

    const removeValue = (value: string) => {
        const updated = added.filter((v: string) => v !== value);
        field.onChange(updated);
    };

    return (
        <div className="flex flex-col gap-2">
            {title && (
                <Label htmlFor={name} className="font-medium text-[#757575]">
                    {title} {required && <span className="text-red-500">*</span>}
                </Label>
            )}
            <div className="flex flex-wrap items-center gap-2">
                {added.map((val: string) => {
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
                                        <span className="text-xs text-gray-500">
                                            {option.subLabel}
                                        </span>
                                    )}
                                    <span className="font-medium">{option.label}</span>
                                    {!disabled && showRemoveButton && (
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

                {!disabled && (
                    <Popover>
                        <PopoverTrigger asChild>
                            <Button
                                type="button"
                                variant="ghost"
                                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-neutral-200 bg-white text-lg text-neutral-600 hover:bg-neutral-50"
                            >
                                {triggerLabel}
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent align="start" className="w-72 border-gray-200 bg-white p-3">
                            <div className="space-y-2">
                                {options.map((option) => {
                                    const isChecked = added.includes(option.value);
                                    const isDisabled =
                                        disableLastUncheck && isChecked && added.length === 1;

                                    return (
                                        <div
                                            key={option.value}
                                            className={cn(
                                                'flex items-center gap-2 rounded p-2',
                                                isDisabled
                                                    ? 'cursor-not-allowed opacity-50'
                                                    : 'cursor-pointer hover:bg-neutral-50',
                                            )}
                                            onClick={() => !isDisabled && toggleValue(option.value)}
                                        >
                                            <Checkbox
                                                inputId={option.value}
                                                checked={isChecked}
                                                onChange={() =>
                                                    !isDisabled && toggleValue(option.value)
                                                }
                                                disabled={isDisabled}
                                            />
                                            <label
                                                htmlFor={option.value}
                                                className={cn(
                                                    'flex flex-1 items-center gap-2 text-sm',
                                                    isDisabled
                                                        ? 'cursor-not-allowed'
                                                        : 'cursor-pointer',
                                                )}
                                            >
                                                {option.subLabel && (
                                                    <span className="text-xs text-gray-500">
                                                        {option.subLabel}
                                                    </span>
                                                )}
                                                <span>{option.label}</span>
                                            </label>
                                        </div>
                                    );
                                })}
                            </div>
                        </PopoverContent>
                    </Popover>
                )}
            </div>
            {error && <p className="text-sm text-red-500">{error.message}</p>}
        </div>
    );
};

export default memo(DynamicMultiSelectForm);
