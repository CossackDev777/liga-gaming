import { useEffect } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useTranslations } from 'next-intl';

interface SystemAccessFormProps {
    name: string;
    label: string;
    initialSystemAccess?: Record<string, boolean>;
}

export const SystemAccessFormGroup = ({ name, initialSystemAccess }: SystemAccessFormProps) => {
    const {
        setValue,
        control,
        formState: { errors },
    } = useFormContext();
    const systemAccessGroup = useWatch({
        control,
        name,
    }) as Record<string, boolean> | undefined;

    const t = useTranslations('tenantManagement.systemAccess');

    useEffect(() => {
        if (
            (!systemAccessGroup || Object.keys(systemAccessGroup).length === 0) &&
            initialSystemAccess &&
            Object.keys(initialSystemAccess).length > 0
        ) {
            setValue(name, initialSystemAccess);
        }
    }, [systemAccessGroup, initialSystemAccess, name, setValue]);

    const handleCheckboxChange = (feature: string) => {
        setValue(name, {
            ...systemAccessGroup,
            [feature]: !systemAccessGroup?.[feature],
        });
    };

    return (
        <div className="space-y-2">
            {systemAccessGroup &&
                Object.entries(systemAccessGroup).map(([key, value]) => (
                    <div key={key} className="flex items-center justify-between gap-2">
                        <Label
                            htmlFor={`${name}-${key}`}
                            className="me-5 inline-flex w-[200px] cursor-pointer items-center justify-between"
                        >
                            <span className="mr-3">{t(key)}</span>
                            <Input
                                id={`${name}-${key}`}
                                type="checkbox"
                                className="peer sr-only w-0"
                                checked={!!value}
                                onChange={() => handleCheckboxChange(key)}
                            />
                            <div className="peer relative h-7 w-14 rounded-full bg-gray-200 peer-checked:bg-green-600 peer-focus:outline-none after:absolute after:start-[4px] after:top-0.5 after:h-6 after:w-6 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:after:translate-x-full peer-checked:after:border-white rtl:peer-checked:after:-translate-x-full dark:border-gray-600 dark:bg-gray-700 dark:peer-checked:bg-green-600"></div>
                        </Label>
                    </div>
                ))}
            {errors[name]?.message && (
                <div className="text-sm text-red-500">{String(errors[name]?.message)}</div>
            )}
        </div>
    );
};
