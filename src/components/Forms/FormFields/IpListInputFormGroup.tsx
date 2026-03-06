import { useEffect, useState } from "react";
import { useFormikContext, ErrorMessage } from "formik";
import { Label } from "@/components/ui/label";
import { FaX } from "react-icons/fa6";

type FormValues = Record<string, unknown>;
interface IpListInputFormGroupProps {
    name: string;
    label: string;
    required?: boolean;
    showToggle?: boolean;
    disabled?: boolean;
}

export const IpListInputTextFormGroup = ({
    name,
    label,
    required = false,
    showToggle = false,
    disabled = false,
}: IpListInputFormGroupProps) => {
    const { values, setFieldValue } = useFormikContext<FormValues>();
    const ipList: string[] = Array.isArray(values[name])
        ? (values[name] as string[])
        : [];
    const [isEnabled, setIsEnabled] = useState(() =>
        showToggle ? ipList.length > 0 : true
    );

    useEffect(() => {
        if (!isEnabled && showToggle) {
            setFieldValue(name, []);
        } else if (isEnabled && ipList.length === 0) {
            setFieldValue(name, [""]);
        }
    }, [isEnabled, showToggle, ipList.length, setFieldValue, name]);

    const updateIp = (index: number, value: string) => {
        const newList = [...ipList];
        newList[index] = value;
        setFieldValue(name, newList);
    };

    const handleAdd = () => {
        setFieldValue(name, [...ipList, ""]);
    };

    const handleRemove = (index: number) => {
        const updated = ipList.filter((_, i) => i !== index);
        setFieldValue(name, updated);
    };

    return (
        <div className="space-y-2">
            <div className="flex items-center justify-between">
                <Label className="text-[#757575] font-medium">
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

            {isEnabled &&
                ipList.map((ip, i) => (
                    <div 
                        key={i}
                        className="flex items-center gap-2 border rounded-md justify-between"
                    >
                        <input
                            type="text"
                            value={ip}
                            onChange={(e) => updateIp(i, e.target.value)}
                            className="focus:outline-none focus:border-none p-2 rounded-md"
                            disabled={disabled}
                            placeholder={`IP Address ${i + 1}`}
                        />

                        {ipList.length > 1 && (
                            <button
                                type="button"
                                onClick={() => handleRemove(i)}
                                className="text-red-500 hover:text-red-700 pr-2"
                                title="Remove IP"
                            >
                                <FaX className="text-blue-600 text-sm" />
                            </button>
                        )}
                    </div>
                ))}

            {isEnabled && (
                <button
                    type="button"
                    onClick={handleAdd}
                    className="text-blue-600 text-sm font-medium hover:underline"
                >
                    + Add IP Address
                </button>
            )}

            {isEnabled && (
                <ErrorMessage
                    name={name}
                    component="div"
                    className="text-red-500 text-sm"
                />
            )}
        </div>
    );
};
