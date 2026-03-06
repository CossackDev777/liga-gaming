'use client';

import { ChangeEvent } from 'react';
import { useFormikContext } from 'formik';
import { PromotionFormValues } from '@/types/promotionManagementTypes';
import { BONUS_TYPE_INITIAL_VALUES_MAP } from '@/utils/constants/promotion';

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
  const { values, setFieldValue } = useFormikContext<PromotionFormValues>();

  const handleBonusTypeChange = (e: ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.value as PromotionFormValues['bonusType'];

    setFieldValue('bonusType', selected);
    setFieldValue('currency', BONUS_TYPE_INITIAL_VALUES_MAP[selected]);
  };

  return (
    <div className="flex w-full flex-col gap-3">
      <label className="text-sm font-medium text-gray-600">
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </label>

      <div className="flex flex-wrap items-center gap-5">
        {options.map((opt) => {
          const isSelected = opt.value === values.bonusType;

          return (
            <label key={opt.value} className="flex cursor-pointer items-center gap-2">
              <input
                type="radio"
                value={opt.value}
                checked={isSelected}
                className="border-2"
                onChange={handleBonusTypeChange}
              />
              <span
                className={`text-sm ${
                  isSelected ? 'font-semibold text-blue-600' : 'font-medium text-gray-600'
                }`}
              >
                {opt.label}
              </span>
            </label>
          );
        })}
      </div>
    </div>
  );
};

export default RadioGroupFormField;
