import { useState } from 'react';
import { useFormContext } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface ResetPasswordFieldProps {
    name: string;
    placeholder: string;
    label?: string;
    required?: boolean;
    addClassName?: string;
}

export const ResetPasswordField = ({
    name,
    placeholder,
    label,
    required,
    addClassName,
}: ResetPasswordFieldProps) => {
    const [type, setType] = useState<'password' | 'text'>('password');
    const {
        register,
        setValue,
        watch,
        formState: { errors },
    } = useFormContext();

    const fieldValue = watch(name);

    const handleReset = () => {
        setType('text');
        setValue(name, 'NewSecureP@ssw0rd456');
    };

    return (
        <div className={addClassName}>
            <div className="flex items-center justify-between">
                <Label htmlFor={name} className="font-medium text-[#757575]">
                    {label}
                    {required && <span className="ml-1 text-red-500">*</span>}
                </Label>
            </div>

            <div className="mb-2 flex items-center rounded border border-[#e0e0e0] bg-[#fafafa] px-3 py-2">
                <Input
                    {...register(name)}
                    id={name}
                    type={type}
                    placeholder={placeholder}
                    disabled
                    value={fieldValue || ''}
                    className="mb-0 h-[22px] flex-1 border-none bg-transparent p-0 text-[#212121] outline-none"
                    autoComplete="current-password"
                />
                <button
                    type="button"
                    onClick={handleReset}
                    className="ml-2 text-xs font-bold text-blue-500"
                >
                    Reset
                </button>
            </div>

            {errors[name]?.message && (
                <div className="text-sm text-red-500">{errors[name]?.message as string}</div>
            )}
        </div>
    );
};
