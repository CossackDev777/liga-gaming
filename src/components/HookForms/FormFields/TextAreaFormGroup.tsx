import { useController, useFormContext } from 'react-hook-form';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

interface TextAreaFormGroupProps {
    name: string;
    label?: string;
    placeholder?: string;
    required?: boolean;
    disabled?: boolean;
    rows?: number;
}

export const TextAreaFormGroup = ({
    name,
    label,
    placeholder,
    required = false,
    disabled = false,
    rows = 3,
}: TextAreaFormGroupProps) => {
    const { control } = useFormContext();
    const {
        field,
        fieldState: { error },
    } = useController({
        name,
        control,
        rules: { required },
    });

    return (
        <div className="space-y-2">
            <Label htmlFor={name} className="font-medium text-[#757575]">
                {label}
                {required && <span className="ml-1 text-red-500">*</span>}
            </Label>

            <Textarea
                {...field}
                id={name}
                placeholder={placeholder}
                disabled={disabled}
                rows={rows}
                value={field.value || ''}
                className={`border-[#e0e0e0] bg-[#fafafa] text-[#212121] focus:border-transparent focus:ring-2 focus:ring-[#2463eb] focus:outline-none ${
                    disabled ? 'cursor-not-allowed opacity-50' : ''
                }`}
            />

            {error && <div className="text-sm text-red-500">{error.message}</div>}
        </div>
    );
};
