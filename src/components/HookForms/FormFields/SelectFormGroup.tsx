import { ReactNode, useEffect } from 'react';
import Image from 'next/image';
import { useFormContext, Controller, useWatch } from 'react-hook-form';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectTrigger,
    SelectValue,
    SelectContent,
    SelectItem,
} from '@/components/ui/select';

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
    const {
        control,
        formState: { errors },
    } = useFormContext();

    const watchedValue = useWatch({ control, name });
    const { setValue } = useFormContext();

    const defaultValue = control?._defaultValues?.[name];
    useEffect(() => {
        if (
            (watchedValue === '' || watchedValue === null || watchedValue === undefined) &&
            options &&
            options.length > 0
        ) {
            if (defaultValue !== watchedValue && defaultValue !== undefined) {
                setValue(name, defaultValue, { shouldValidate: true, shouldDirty: true });
                if (onChange) onChange(defaultValue);
            }
        }
    }, [watchedValue, options, name, setValue, onChange, defaultValue]);

    return (
        <div className={`space-y-2 ${addClassName || ''}`}>
            <Label htmlFor={name} className="flex gap-1 font-medium text-[#757575]">
                {icon}
                {label}
                {required && <span className="text-red-500">*</span>}
            </Label>

            <Controller
                name={name}
                control={control}
                defaultValue={watchedValue ?? ''}
                render={({ field }) => (
                    <Select
                        value={field.value ?? watchedValue ?? ''}
                        onValueChange={(val) => {
                            field.onChange(val);
                            if (onChange) onChange(val);
                        }}
                        disabled={disabled}
                    >
                        <SelectTrigger
                            id={name}
                            className={`w-full border-[#e0e0e0] bg-[#fafafa] text-[#212121] focus:border-transparent focus:ring-2 focus:ring-[#2463eb] focus:outline-none ${
                                disabled ? 'cursor-not-allowed opacity-50' : ''
                            }`}
                        >
                            <SelectValue placeholder={placeholder} />
                        </SelectTrigger>

                        <SelectContent className="border-[#e0e0e0] bg-[#fafafa] text-[#212121]">
                            {options.length === 0 ? (
                                <SelectItem disabled value="loading">
                                    Loading...
                                </SelectItem>
                            ) : (
                                options.map(({ label, value }) => (
                                    <SelectItem key={value} value={value}>
                                        <span className="flex items-center gap-2">
                                            {currencyFlags && currencyFlags[label] && (
                                                <Image
                                                    src={currencyFlags[label]}
                                                    alt={label}
                                                    width={20}
                                                    height={20}
                                                    className="h-5 w-5"
                                                />
                                            )}
                                            <span>{label}</span>
                                        </span>
                                    </SelectItem>
                                ))
                            )}
                        </SelectContent>
                    </Select>
                )}
            />

            {errors[name] && (
                <div className="text-sm text-red-500">
                    {(errors[name]?.message as string) || ''}
                </div>
            )}
        </div>
    );
};
