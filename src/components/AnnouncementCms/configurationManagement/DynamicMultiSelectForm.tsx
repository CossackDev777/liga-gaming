'use client';

import { ReactNode, memo, useEffect, useState } from 'react';
import { useFormContext, useController, Control } from 'react-hook-form';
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
    name?: string;
    options: Option[];
    removable?: boolean;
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
    externalValue?: string[];
    onExternalChange?: (val: string[]) => void;
};

type FormValues = Record<string, string[]>;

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
    externalValue,
    removable = true,
    onExternalChange,
}: MultiSelectPopoverProps) => {
    const formContext = useFormContext<FormValues>();
    const control: Control<FormValues> | undefined = formContext?.control;

    const controller = useController({
        name: name ?? '__DUMMY__',
        control: control ?? ({} as Control<FormValues>),
        defaultValue: externalValue ?? [],
    });

    const [internalValue, setInternalValue] = useState<string[]>(externalValue ?? []);

    useEffect(() => {
        if (externalValue) {
            setInternalValue(externalValue);
        }
    }, [externalValue]);

    const toggleValue = (value: string) => {
        setInternalValue((prev) => {
            const updated = prev.includes(value)
                ? prev.filter((v) => v !== value)
                : [...prev, value];
            if (onExternalChange) {
                setTimeout(() => onExternalChange(updated), 0);
            }

            if (controller?.field) {
                controller.field.onChange(updated);
            }

            return updated;
        });
    };

    const removeValue = (value: string) => {
        setInternalValue((prev) => {
            const updated = prev.filter((v) => v !== value);

            if (onExternalChange) {
                setTimeout(() => onExternalChange(updated), 0);
            }

            if (controller?.field) {
                controller.field.onChange(updated);
            }

            return updated;
        });
    };

    return (
        <div className="flex flex-col gap-2">
            {title && (
                <Label htmlFor={name} className="font-medium text-[#757575]">
                    {title} {required && <span className="text-red-500">*</span>}
                </Label>
            )}

            {/* Display selected chips */}
            <div className="flex flex-wrap items-center gap-2">
                {internalValue.map((val) => {
                    const option = options.find((o) => o.value === val);
                    if (!option) return null;

                    const isSelected = selectable && selected === val;

                    return (
                        <div
                            key={option.value}
                            className={cn(
                                chipColor,
                                'flex cursor-pointer items-center gap-1 rounded-md border border-neutral-200 px-3 py-2 text-sm text-neutral-700',
                                { [selectedChipStyles]: isSelected },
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
                                    {removable && !disabled && (
                                        <span
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                removeValue(option.value);
                                            }}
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

                {/* Popover for selecting options */}
                {!disabled && (
                    <Popover>
                        <PopoverTrigger asChild>
                            <Button
                                type="button"
                                variant="default"
                                className="h-9 w-9 rounded-md bg-blue-600 text-white"
                            >
                                {triggerLabel}
                            </Button>
                        </PopoverTrigger>

                        <PopoverContent
                            className="w-80 rounded-xl border border-gray-100 bg-white p-0 shadow-2xl"
                            sideOffset={10}
                            align="start"
                        >
                            <div className="divide-y divide-gray-200">
                                {options.map((option) => (
                                    <div
                                        key={option.value}
                                        className="flex items-center justify-between px-4 py-3 hover:bg-gray-50"
                                    >
                                        <div className="flex items-baseline gap-2">
                                            {option.subLabel && (
                                                <span className="text-[10px] text-gray-500">
                                                    {option.subLabel}
                                                </span>
                                            )}
                                            <span className="text-base font-semibold">
                                                {option.label}
                                            </span>
                                        </div>
                                        <Checkbox
                                            inputId={option.value}
                                            value={option.value}
                                            checked={internalValue.includes(option.value)}
                                            onChange={() => toggleValue(option.value)}
                                            className="h-6 w-6 border-blue-600 bg-blue-600"
                                        />
                                    </div>
                                ))}
                            </div>
                        </PopoverContent>
                    </Popover>
                )}
            </div>
        </div>
    );
};

export default memo(DynamicMultiSelectForm);
