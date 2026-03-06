'use client';

import { useEffect } from 'react';
import { useFormContext, useFieldArray } from 'react-hook-form';
import { Label } from '@/components/ui/label';
import { FaX } from 'react-icons/fa6';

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
    const {
        control,
        register,
        watch,
        setValue,
        formState: { errors },
    } = useFormContext();

    const { fields, append, remove } = useFieldArray({
        control,
        name,
    });

    const ipList = watch(name) || [];

    const isEnabled = showToggle ? ipList.length > 0 : true;

    const toggleEnabled = (enabled: boolean) => {
        if (!enabled) {
            setValue(name, []);
        } else if (enabled && ipList.length === 0) {
            setValue(name, [{ value: '' }]);
        }
    };

    useEffect(() => {
        toggleEnabled(isEnabled);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [ipList.length, isEnabled]);

    const handleAdd = () => append({ value: '' });
    const handleRemove = (index: number) => remove(index);

    return (
        <div className="space-y-2">
            <div className="flex items-center justify-between">
                <Label className="font-medium text-[#757575]">
                    {label}
                    {required && <span className="ml-1 text-red-500">*</span>}
                </Label>

                {showToggle && (
                    <input
                        type="checkbox"
                        checked={isEnabled}
                        onChange={(e) => toggleEnabled(e.target.checked)}
                        className="h-5 w-5 appearance-none rounded-md border border-[#d3d3d3] bg-white checked:border-[#2463eb] checked:bg-[#2463eb]"
                    />
                )}
            </div>

            {isEnabled &&
                fields.map((field, index) => (
                    <div
                        key={field.id}
                        className="flex items-center justify-between gap-2 rounded-md border"
                    >
                        <input
                            type="text"
                            {...register(`${name}.${index}.value` as const)}
                            disabled={disabled}
                            className="w-full rounded-md p-2 focus:border-none focus:outline-none"
                            placeholder={`IP Address ${index + 1}`}
                        />
                        {fields.length > 1 && (
                            <button
                                type="button"
                                onClick={() => handleRemove(index)}
                                className="pr-2 text-red-500 hover:text-red-700"
                                title="Remove IP"
                            >
                                <FaX className="text-sm text-blue-600" />
                            </button>
                        )}
                    </div>
                ))}

            {isEnabled && (
                <button
                    type="button"
                    onClick={handleAdd}
                    className="text-sm font-medium text-blue-600 hover:underline"
                >
                    + Add IP Address
                </button>
            )}

            {isEnabled && errors[name] && (
                <p className="text-sm text-red-500">
                    {errors[name]?.message ||
                        (Array.isArray(errors[name]) && errors[name]?.[0]?.value?.message)}
                </p>
            )}
        </div>
    );
};
