import { Control, Controller, FieldValues, Path } from 'react-hook-form';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface FormNumberInputProps<TFieldValues extends FieldValues = FieldValues> {
    name: Path<TFieldValues>;
    control: Control<TFieldValues>;
    label: string;
    placeholder?: string;
    required?: boolean;
    disabled?: boolean;
    addClassName?: string;
    min?: number;
    max?: number;
    step?: number;
    parseAs?: 'float' | 'int';
}

export const FormNumberInput = <TFieldValues extends FieldValues = FieldValues>({
    name,
    control,
    label,
    placeholder = '0',
    required = false,
    disabled = false,
    addClassName,
    min,
    max,
    step,
    parseAs = 'float',
}: FormNumberInputProps<TFieldValues>) => {
    return (
        <Controller
            name={name}
            control={control}
            render={({ field, fieldState: { error } }) => (
                <div className={`space-y-2 ${addClassName || ''}`}>
                    <Label htmlFor={name} className="text-sm font-medium text-gray-700">
                        {label}
                        {required && <span className="ml-1 text-red-500">*</span>}
                    </Label>
                    <Input
                        {...field}
                        id={name}
                        type="number"
                        placeholder={placeholder}
                        disabled={disabled}
                        min={min}
                        max={max}
                        step={step}
                        className="border-[#e0e0e0] bg-[#fafafa] text-[#212121] focus:border-transparent focus:ring-2 focus:ring-blue-600 focus:outline-none"
                        onChange={(e) => {
                            const value =
                                parseAs === 'int'
                                    ? parseInt(e.target.value) || 0
                                    : parseFloat(e.target.value) || 0;
                            field.onChange(value);
                        }}
                        onFocus={(e) => e.target.select()}
                    />
                    {error && <div className="text-sm text-red-500">{error.message}</div>}
                </div>
            )}
        />
    );
};
