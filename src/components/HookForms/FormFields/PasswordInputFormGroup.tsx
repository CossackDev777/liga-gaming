import React, { useState } from 'react';
import { Eye, EyeClosed } from 'lucide-react';
import { useFormContext, FieldError, FieldValues } from 'react-hook-form';

interface Props {
    name: string;
    label: string;
    placeholder?: string;
    required?: boolean;
    disabled?: boolean;
    autoComplete?: string;
}

export const PasswordInputFormGroup: React.FC<Props> = ({
    name,
    label,
    placeholder = 'Enter password',
    required = false,
    disabled = false,
    autoComplete = 'current-password',
}) => {
    const {
        register,
        formState: { errors },
    } = useFormContext<FieldValues>();
    const [showPassword, setShowPassword] = useState(false);

    const fieldError = errors[name] as FieldError | undefined;

    return (
        <div className="space-y-2">
            <label htmlFor={name} className="block text-sm font-medium text-[#757575]">
                {label} {required && <span className="text-red-500">*</span>}
            </label>
            <div className="relative">
                <input
                    {...register(name)}
                    id={name}
                    type={showPassword ? 'text' : 'password'}
                    placeholder={placeholder}
                    disabled={disabled}
                    autoComplete={autoComplete}
                    className={`w-full rounded-md border border-[#d3d3d3] px-3 py-2 pr-10 outline-none focus:ring-2 ${
                        fieldError ? 'border-red-500 focus:ring-red-500' : 'focus:ring-blue-500'
                    }`}
                />
                <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600"
                >
                    {showPassword ? <Eye className="h-4 w-4" /> : <EyeClosed className="h-4 w-4" />}
                </button>
            </div>
            {fieldError && <p className="text-xs text-red-500">{fieldError.message}</p>}
        </div>
    );
};
