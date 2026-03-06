import React from 'react';
import { useFormContext } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface ToggleFormGroupProps {
    name: string;
    label: string;
}

export const ToggleFormGroup = ({ name, label }: ToggleFormGroupProps) => {
    const {
        register,
        setValue,
        watch,
        formState: { errors },
    } = useFormContext();

    const fieldValue = watch(name);
    const isActive = fieldValue === 'active';

    return (
        <div className="space-y-2">
            <div className="flex items-center justify-between">
                <Label htmlFor={name} className="me-5 inline-flex cursor-pointer items-center">
                    <span className="mx-3 ms-3 text-sm font-medium text-gray-900 dark:text-gray-300">
                        {label}
                    </span>

                    <Input
                        {...register(name)}
                        id={name}
                        type="checkbox"
                        className="peer sr-only w-0"
                        checked={isActive}
                        onChange={(e) => setValue(name, e.target.checked ? 'active' : 'inactive')}
                    />

                    <div className="peer relative h-7 w-14 rounded-full bg-gray-200 peer-checked:bg-green-600 peer-focus:outline-none after:absolute after:start-[4px] after:top-0.5 after:h-6 after:w-6 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:after:translate-x-full peer-checked:after:border-white rtl:peer-checked:after:-translate-x-full dark:border-gray-600 dark:bg-gray-700 dark:peer-checked:bg-green-600"></div>
                </Label>
            </div>

            {errors[name]?.message && (
                <div className="text-sm text-red-500">{errors[name]?.message as string}</div>
            )}
        </div>
    );
};
