import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useField } from "formik";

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
    addClassName
}: ResetPasswordFieldProps) => {
    const [type, setType] = useState('password');
    const [field, , helpers] = useField(name);

    return (
        <div className={`${addClassName}`}>
            <div className="flex items-center justify-between">
                <Label htmlFor={name} className="text-[#757575] font-medium">
                    {label}
                    {required && <span className="text-red-500 ml-1">*</span>}
                </Label>
            </div>

            <div className="border bg-[#fafafa] border-[#e0e0e0] flex items-center px-3 py-2 rounded mb-2">
                <Input
                    {...field}
                    id={name}
                    type={type}
                    placeholder={placeholder}
                    disabled
                    value={field.value || ""}
                    className="text-[#212121] border-none outline-none bg-transparent p-0 flex-1 mb-0 h-[22px]"
                    autoComplete="current-password"
                />
                <button
                    type="button"
                    onClick={() => {
                        setType("text")
                        helpers.setValue('NewSecureP@ssw0rd456')
                    }}
                    className="ml-2 text-xs text-blue-500 font-bold"
                >
                    Reset
                </button>
            </div>
        </div>
    );
}