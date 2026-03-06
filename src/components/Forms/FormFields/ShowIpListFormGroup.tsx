import { useFormikContext, ErrorMessage } from "formik";
import { FaX } from "react-icons/fa6";
import { useEffect } from "react";

interface ShowIpListFormGroupProps {
    name: string;
    label: string;
    initialIps: string[];
}
type FormValues = Record<string, unknown>;

export const ShowIpListFormGroup = ({
    name,
    initialIps,
}: ShowIpListFormGroupProps) => {
    const { values, setFieldValue } = useFormikContext<FormValues>();
    const ipList: string[] = Array.isArray(values[name])
        ? (values[name] as string[])
        : [];
    useEffect(() => {
        if (initialIps?.length && ipList.length === 0) {
            setFieldValue(name, initialIps);
        }
    }, [initialIps, ipList.length, name, setFieldValue]);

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
            {ipList.map((ip, i) => (
                <div
                    key={`${name}-${i}`}
                    className="flex items-center justify-between pr-2 gap-2 border rounded-md"
                >
                    <input
                        type="text"
                        value={ip}
                        onChange={(e) => updateIp(i, e.target.value)}
                        className="focus:outline-none focus:border-none p-2 rounded-md"
                        placeholder={`IP Address ${i + 1}`}
                        inputMode="numeric"
                    />
                    {ipList.length > 1 && (
                        <button
                            type="button"
                            onClick={() => handleRemove(i)}
                            className="text-red-500 hover:text-red-700"
                            title="Remove IP"
                        >
                            <FaX className="text-blue-600 text-sm" />
                        </button>
                    )}
                </div>
            ))}
            <button
                type="button"
                onClick={handleAdd}
                className="text-blue-600 text-sm font-medium hover:underline"
            >
                + Add IP Address
            </button>
            <ErrorMessage name={name} component="div" className="text-red-500 text-sm" />
        </div>
    );
};
