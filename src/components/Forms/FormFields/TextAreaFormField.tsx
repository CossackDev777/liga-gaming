import { useField } from "formik";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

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
    const [field, meta] = useField(name);

    return (
        <div className="space-y-2">
            <Label htmlFor={name} className="text-[#757575] font-medium">
                {label}
                {required && <span className="text-red-500 ml-1">*</span>}
            </Label>

            <Textarea
                {...field}
                id={name}
                placeholder={placeholder}
                disabled={disabled}
                rows={rows}
                value={field.value || ""}
                className={`bg-[#fafafa] border-[#e0e0e0] text-[#212121] focus:outline-none focus:ring-2 focus:ring-[#2463eb] focus:border-transparent ${
                    disabled ? "opacity-50 cursor-not-allowed" : ""
                }`}
            />
            
            {meta.touched && meta.error && (
                <div className="text-red-500 text-sm">{meta.error}</div>
            )}
        </div>
    );
};