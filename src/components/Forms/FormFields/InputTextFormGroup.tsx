import { useEffect, useState } from "react";
import { ErrorMessage, useField, useFormikContext } from "formik";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Primitive = string | number | boolean | null | undefined;
type FormValues = Record<string, Primitive>;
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
    type = "text",
    showToggle = false,
    disabled = false,
    addClassName,
    autocompleted,
    subLabel
}: InputTextFormGroupProps) => {
    const { initialValues } = useFormikContext<FormValues>();
    const [field] = useField(name);
    const initialFieldValue = initialValues?.[name];

    const [isEnabled, setIsEnabled] = useState(
        showToggle ? Boolean(initialFieldValue) : true
    );

    useEffect(() => {
        if (showToggle && initialFieldValue) {
            setIsEnabled(true);
        }
    }, [initialFieldValue, showToggle]);

    return (
        <div className={`space-y-2 ${addClassName}`}>
            <div className="flex items-center justify-between">
                {!subLabel ? (
                    <Label htmlFor={name} className="text-[#757575] font-medium">
                        {label}
                        {required && <span className="text-red-500 ml-1">*</span>}
                    </Label>
                ) : (
                    <div className="flex justify-between w-full items-center h-[14px]">
                        <Label htmlFor={name} className="text-[#757575] font-medium">
                            {label}
                            {required && <span className="text-red-500 ml-1">*</span>}
                        </Label>
                        <span className="text-xs text-gray-500 h-full">{subLabel}</span>
                    </div>
                )}

                {showToggle && (
                    <input
                        type="checkbox"
                        checked={isEnabled}
                        onChange={(e) => setIsEnabled(e.target.checked)}
                        className="w-5 h-5 appearance-none rounded-md border border-[#d3d3d3] bg-white checked:bg-[#2463eb] checked:border-[#2463eb] relative
                        before:content-[''] before:absolute before:inset-0 before:flex before:items-center before:justify-center
                        checked:before:content-['✓'] checked:before:text-white checked:before:text-sm checked:before:font-bold"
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
                        value={field.value || ""}
                        className="bg-[#fafafa] border-[#e0e0e0] text-[#212121] focus:outline-none focus:ring-2 focus:ring-[#2463eb] focus:border-transparent"
                        autoComplete={autocompleted ? "on" : "off"}
                    />
                    <ErrorMessage name={name} component="div" className="text-red-500 text-sm" />
                </>
            )}
        </div>
    );
};
