import { Control, Controller, FieldValues, Path } from 'react-hook-form';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface FormInputProps<TFieldValues extends FieldValues = FieldValues> {
    name: Path<TFieldValues>;
    control: Control<TFieldValues>;
    label: string;
    placeholder?: string;
    required?: boolean;
    type?: string;
    disabled?: boolean;
    addClassName?: string;
    autoComplete?: boolean;
    subLabel?: string;
}

export const FormInput = <TFieldValues extends FieldValues = FieldValues>({
    name,
    control,
    label,
    placeholder,
    required = false,
    type = 'text',
    disabled = false,
    addClassName,
    autoComplete,
    subLabel,
}: FormInputProps<TFieldValues>) => {
    return (
        <Controller
            name={name}
            control={control}
            render={({ field, fieldState: { error } }) => (
                <div className={`space-y-2 ${addClassName || ''}`}>
                    <div className="flex items-center justify-between">
                        {!subLabel ? (
                            <Label htmlFor={name} className="font-medium text-[#757575]">
                                {label}
                                {required && <span className="ml-1 text-red-500">*</span>}
                            </Label>
                        ) : (
                            <div className="flex h-[14px] w-full items-center justify-between">
                                <Label htmlFor={name} className="font-medium text-[#757575]">
                                    {label}
                                    {required && <span className="ml-1 text-red-500">*</span>}
                                </Label>
                                <span className="h-full text-xs text-gray-500">{subLabel}</span>
                            </div>
                        )}
                    </div>
                    <Input
                        {...field}
                        id={name}
                        type={type}
                        placeholder={placeholder}
                        disabled={disabled}
                        value={field.value || ''}
                        className="border-[#e0e0e0] bg-[#fafafa] text-[#212121] focus:border-transparent focus:ring-2 focus:ring-[#2463eb] focus:outline-none"
                        autoComplete={autoComplete ? 'on' : 'off'}
                    />
                    {error && <div className="text-sm text-red-500">{error.message}</div>}
                </div>
            )}
        />
    );
};
