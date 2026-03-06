import { useEffect } from "react";
import { useFormikContext, ErrorMessage } from "formik";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useTranslations } from "next-intl";

interface SystemAccessFormProps {
    name: string;
    label: string;
    initialSystemAccess: Record<string, boolean>;
}

type FormValues = Record<string, unknown>;

export const SystemAccessFormGroup = ({
    name,
    initialSystemAccess,
}: SystemAccessFormProps) => {
    const { values, setFieldValue } = useFormikContext<FormValues>();
    const systemAccessGroup: Record<string, boolean> = (values[name] ??
        {}) as Record<string, boolean>;
    const t = useTranslations("tenantManagement.systemAccess");
    useEffect(() => {
        const current = values[name];
        if (
            (!current || Object.keys(current as object).length === 0) &&
            Object.keys(initialSystemAccess).length > 0
        ) {
            setFieldValue(name, initialSystemAccess);
        }
    }, [initialSystemAccess, name, setFieldValue, values]);

    const handleCheckboxChange = (feature: string) => {
        setFieldValue(name, {
            ...systemAccessGroup,
            [feature]: !systemAccessGroup[feature],
        });
    };

    return (
        <div className="space-y-2">
            {Object.entries(systemAccessGroup).map(([key, value]) => (
                <div key={key} className="flex items-center gap-2 justify-between">
                    <Label
                        htmlFor={`${name}-${key}`}
                        className="inline-flex items-center me-5 cursor-pointer w-[200px] justify-between"
                    >
                        <span className="mr-3">{t(key)}</span>
                        <Input
                            id={`${name}-${key}`}
                            type="checkbox"
                            className="sr-only peer w-0"
                            checked={value}
                            onChange={() => handleCheckboxChange(key)}
                        />
                        <div className="relative w-14 h-7 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:start-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all dark:border-gray-600 peer-checked:bg-green-600 dark:peer-checked:bg-green-600"></div>
                    </Label>
                </div>
            ))}
            <ErrorMessage name={name} component="div" className="text-red-500 text-sm" />
        </div>
    );
};
