'use client';

import { useFormContext, useController } from 'react-hook-form';
import { PromotionFormValues } from '@/types/promotionManagementTypes';
import { BONUS_TYPE_INITIAL_VALUES_MAP } from '@/utils/constants/promotion';
import * as RadioGroup from '@radix-ui/react-radio-group';

interface Option {
    label: string;
    value: PromotionFormValues['bonusType'];
}

interface RadioGroupFormFieldProps {
    name?: string;
    label: string;
    options: Option[];
    required?: boolean;
}

const RadioGroupFormField = ({ label, options, required = false }: RadioGroupFormFieldProps) => {
    const { watch, setValue, control } = useFormContext<PromotionFormValues>();
    const bonusType = watch('bonusType');

    const {
        fieldState: { error },
    } = useController({ name: 'bonusType', control });

    const handleValueChange = (value: PromotionFormValues['bonusType']) => {
        setValue('bonusType', value, { shouldDirty: true, shouldValidate: true });
        setValue('currency', BONUS_TYPE_INITIAL_VALUES_MAP[value] as never, {
            shouldDirty: true,
            shouldValidate: true,
        });
    };

    return (
        <div className="flex w-full flex-col gap-3">
            <label className="text-sm font-medium text-gray-600">
                {label}
                {required && <span className="ml-1 text-red-500">*</span>}
            </label>

            <RadioGroup.Root
                value={bonusType}
                onValueChange={handleValueChange}
                className="flex flex-wrap items-center gap-5"
            >
                {options.map((opt) => {
                    const isSelected = opt.value === bonusType;

                    return (
                        <div key={opt.value} className="flex items-center gap-2">
                            <RadioGroup.Item
                                id={opt.value}
                                value={opt.value}
                                className="data-[state=checked]:border-primary data-[state=checked]:bg-primary flex size-4 items-center justify-center rounded-full border border-gray-300 bg-white"
                            >
                                <RadioGroup.Indicator className="size-2 rounded-full bg-white" />
                            </RadioGroup.Item>
                            <label
                                htmlFor={opt.value}
                                className={`cursor-pointer text-sm ${
                                    isSelected
                                        ? 'text-primary font-semibold'
                                        : 'font-medium text-gray-600'
                                }`}
                            >
                                {opt.label}
                            </label>
                        </div>
                    );
                })}
            </RadioGroup.Root>

            {error && <p className="text-xs text-red-500">{error.message}</p>}
        </div>
    );
};

export default RadioGroupFormField;
