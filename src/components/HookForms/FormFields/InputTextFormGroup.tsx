import React, { useEffect, useState } from 'react';
import { useController, useFormContext } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface InputTextFormGroupProps {
    name: string;
    label: string;
    placeholder?: string;
    required?: boolean;
    type?: string;
    showToggle?: boolean;
    disabled?: boolean;
    addClassName?: string;
    autocompleted?: boolean;
    subLabel?: string;
}

export const InputTextFormGroup = ({
    name,
    label,
    placeholder,
    required = false,
    type = 'text',
    showToggle = false,
    disabled = false,
    addClassName,
    autocompleted,
    subLabel,
}: InputTextFormGroupProps) => {
    const { control, watch } = useFormContext();
    const {
        field,
        fieldState: { error },
    } = useController({ name, control });
    const fieldValue = watch(name);
    const [isEnabled, setIsEnabled] = useState(showToggle ? !!fieldValue : true);

    useEffect(() => {
        if (showToggle && fieldValue) setIsEnabled(true);
    }, [fieldValue, showToggle]);

    const errorMessage = error?.message || '';

    return (
        <div className={`flex flex-col gap-2 ${addClassName}`}>
            <div className="flex items-center justify-between">
                {!subLabel ? (
                    <Label htmlFor={name} className="font-medium text-[#757575]">
                        {label}
                        {required && <span className="ml-1 text-red-500">*</span>}
                    </Label>
                ) : (
                    <div className="flex w-full items-center justify-between">
                        <Label htmlFor={name} className="font-medium text-[#757575]">
                            {label}
                            {required && <span className="ml-1 text-red-500">*</span>}
                        </Label>
                        <span className="text-xs text-gray-500">{subLabel}</span>
                    </div>
                )}

                {showToggle && (
                    <input
                        type="checkbox"
                        checked={isEnabled}
                        onChange={(e) => setIsEnabled(e.target.checked)}
                        className="relative h-5 w-5 appearance-none rounded-md border border-[#d3d3d3] bg-white before:absolute before:inset-0 before:flex before:items-center before:justify-center before:content-[''] checked:border-[#2463eb] checked:bg-[#2463eb] checked:before:text-sm checked:before:text-white checked:before:content-['✓']"
                    />
                )}
            </div>

            {isEnabled && (
                <>
                    <Input
                        {...field}
                        id={name}
                        type={type}
                        placeholder={placeholder}
                        disabled={disabled}
                        autoComplete={autocompleted ? 'on' : 'off'}
                        className="border-[#e0e0e0] bg-[#fafafa] text-[#212121] focus:ring-2 focus:ring-[#2463eb]"
                    />
                    {errorMessage && <div className="text-sm text-red-500">{errorMessage}</div>}
                </>
            )}
        </div>
    );
};
