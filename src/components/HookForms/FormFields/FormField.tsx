import { Label } from '@/components/ui/label';
import { ReactNode } from 'react';
import { useFormContext } from 'react-hook-form';

const FormField = ({
    label,
    name,
    required,
    children,
}: {
    label: string;
    name: string;
    required?: boolean;
    children: ReactNode;
}) => {
    const {
        formState: { errors },
    } = useFormContext();

    const error = errors[name]?.message as string | undefined;

    return (
        <div className="flex w-full flex-col gap-2">
            <Label htmlFor={name} className="flex gap-1 font-medium text-[#757575]">
                {label}
                {required && <span className="text-red-500">*</span>}
            </Label>

            {children}
            {error && <div className="text-sm text-red-500">{error}</div>}
        </div>
    );
};

export default FormField;
