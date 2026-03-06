import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { ErrorMessage, useField, useFormikContext } from "formik";
import Image from "next/image";
import { useEffect, useState } from "react";
import { currencyFlags } from "@/utils/flagsUtil";
import {
    Select,
    SelectTrigger,
    SelectValue,
    SelectContent,
    SelectItem,
} from "@/components/ui/select";
interface Option {
    label: string;
    value: string;
}
interface Props {
    balanceName: string,
    currencyName: string,
    label?: string,
    options: Option[];
    placeholder?: string,
    currencyPlaceholder?: string,
    required?: boolean,
    showToggle?: boolean,
    disabled?: boolean,
    onChange?: (value: string) => void,
    addClassName?: string
}
export const BalanceInputFormGroup = ({
    balanceName,
    currencyName,
    label,
    options,
    placeholder,
    currencyPlaceholder,
    required = false,
    showToggle = false,
    disabled = false,
    onChange,
    addClassName
}: Props) => {
    const [balanceField] = useField(balanceName);
    const { initialValues } = useFormikContext<Record<string, unknown>>();
    const initialBalance = initialValues?.[balanceName];

    const [isEnabled, setIsEnabled] = useState(
        showToggle ? Boolean(initialBalance) : true
    );

    useEffect(() => {
        if (showToggle && initialBalance) {
            setIsEnabled(true);
        }
    }, [initialBalance, showToggle]);

    const [currencyField, , helpers] = useField(currencyName);
    const handleChange = (val: string) => {
        helpers.setValue(val);
        if (onChange) {
            onChange(val);
        }
    };

    return (
        <div className={`space-y-2 ${addClassName}`}>
            <div className="flex items-center justify-between">
                <Label htmlFor={balanceName} className="text-[#757575] font-medium">
                    {label}
                    {required && <span className="text-red-500 ml-1">*</span>}
                </Label>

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
                <div>
                    <div className="mb-2 flex bg-[#fafafa] border border-[#e0e0e0] text-[#212121] rounded-md focus-within:border-transparent focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-[#2463eb]">
                        <Input
                            {...balanceField}
                            id={balanceName}
                            type="text"
                            placeholder={placeholder}
                            disabled={disabled}
                            value={balanceField.value || ""}
                            className="text-[#212121] bg-[#fafafa] border-0 focus:ring-transparent"
                        />
                        <Select
                            value={typeof currencyField.value === "string" ? currencyField.value : ""}
                            onValueChange={handleChange}
                            disabled={disabled}
                        >
                            <SelectTrigger
                                id={currencyName}
                                className={`${addClassName} w-full bg-[#fafafa] border-0 w-50 focus:ring-transparent ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
                            >
                                <SelectValue placeholder={currencyPlaceholder} />
                            </SelectTrigger>

                            <SelectContent className="text-[#212121] bg-[#fafafa] border-[#e0e0e0]">
                                {options.length === 0 ? (
                                    <SelectItem disabled value="loading">
                                        Loading...
                                    </SelectItem>
                                ) : (
                                    options.map(({ label, value }) => (
                                        <SelectItem key={value} value={value}>
                                            <span className="flex items-center gap-2">
                                                {currencyFlags && <Image src={currencyFlags[label]} alt={label} width={20} height={20} className="w-5 h-5" />}
                                                <span>{label}</span>
                                            </span>
                                        </SelectItem>
                                    ))
                                )}
                            </SelectContent>
                        </Select>
                    </div>
                    <ErrorMessage name={balanceName} component="div" className="text-red-500 text-sm" />
                    <ErrorMessage name={currencyName} component="div" className="text-red-500 text-sm" />
                </div>
            )}
        </div>
    );
};
