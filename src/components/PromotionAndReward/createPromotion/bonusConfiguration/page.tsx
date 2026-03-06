import { useFormContext } from 'react-hook-form';
import { Calendar } from 'primereact/calendar';
import { Nullable } from 'primereact/ts-helpers';

import FormField from '@/components/HookForms/FormFields/FormField';
import RadioGroupFormField from '@/components/HookForms/FormFields/RadioGroupFormField';
import { SelectFormGroup } from '@/components/HookForms/FormFields/SelectFormGroup';
import { InputTextFormGroup } from '@/components/HookForms/FormFields/InputTextFormGroup';
import DepositInfo from '@/components/PromotionAndReward/createPromotion/depositInfo/DepositInfo';
import SelectableInput from '@/components/ui/selectable-input';
import { PromotionFormValues } from '@/types/promotionManagementTypes';

const bonusTypeOptions: { label: string; value: PromotionFormValues['bonusType'] }[] = [
    { label: 'Percentage', value: 'percentage' },
    { label: 'Fixed', value: 'fixed' },
    { label: 'Tiered', value: 'tiered' },
    { label: 'Free Spin', value: 'freeSpin' },
];

const applyToDepositOptions = [
    { label: 'First X Deposit', value: 'firstXDeposit' },
    { label: 'All Deposit', value: 'allDeposit' },
    { label: 'First Deposit', value: 'firstDeposit' },
];

type BonusConfigurationProps = {
    availableCurrencies: string[];
    selectedCurrencies: string[];
    onSelectedCurrenciesChange: (currencies: string[]) => void;
    loading: boolean;
    error: string | null;
};

const BonusConfiguration = ({
    availableCurrencies,
    selectedCurrencies,
    onSelectedCurrenciesChange,
    loading,
    error,
}: BonusConfigurationProps) => {
    const { watch, setValue } = useFormContext<PromotionFormValues>();
    const bonusType = watch('bonusType');
    const expiryDays = watch('expiryDays');

    const expiryDateValue: Nullable<Date> = expiryDays ? new Date(expiryDays) : null;

    const handleExpiryDateChange = (value: Nullable<Date>) => {
        setValue('expiryDays', value ? value.toISOString() : '', {
            shouldDirty: true,
            shouldValidate: true,
        });
    };

    return (
        <div className="flex flex-col gap-5">
            <h2 className="text-lg font-semibold text-gray-900">Bonus Configuration</h2>

            <div className="flex flex-wrap justify-start gap-8">
                <RadioGroupFormField
                    name="bonusType"
                    label="Bonus Type"
                    options={bonusTypeOptions}
                />

                {bonusType === 'freeSpin' && (
                    <>
                        <div className="max-w-[300px] min-w-[300px] flex-1">
                            <InputTextFormGroup
                                name="spinCounts"
                                label="Spin Counts"
                                placeholder="Fill in spin counts"
                                addClassName="w-full"
                            />
                        </div>
                        <div className="max-w-[300px] min-w-[300px] flex-1">
                            <SelectFormGroup
                                name="eligibleGames"
                                label="Eligible Games"
                                options={[]}
                                placeholder="Select eligible games"
                                addClassName="w-full"
                            />
                        </div>
                    </>
                )}
                {bonusType === 'percentage' && (
                    <div className="max-w-[300px] min-w-[300px] flex-1">
                        <InputTextFormGroup
                            name="bonusPercentage"
                            label="Bonus Percentage"
                            placeholder="Fill in bonus percentage"
                            addClassName="w-full"
                        />
                    </div>
                )}
                <div className="max-w-[300px] min-w-[300px] flex-1">
                    <InputTextFormGroup
                        name="turnoverMultiplier"
                        label="Turnover Multiplier"
                        placeholder="Fill in turnover multiplier"
                        addClassName="w-full"
                    />
                </div>
                <div className="max-w-[300px] min-w-[300px] flex-1">
                    <FormField label="Expiry days" name="expiryDays">
                        <Calendar
                            value={expiryDateValue}
                            onChange={(e) => handleExpiryDateChange(e.value)}
                            selectionMode="single"
                            showTime
                            variant="filled"
                            hourFormat="12"
                            panelClassName="form-field-calendar w-64 bg-white rounded-md border border-gray-400 px-3 py-2 text-sm focus:border-black focus:ring-0"
                            inputClassName="w-full h-10 px-[13px] py-[11px] bg-gray-50 rounded-md border border-gray-200 text-[12px] text-gray-800"
                        />
                    </FormField>
                </div>
                {(bonusType === 'percentage' || bonusType === 'fixed') && (
                    <>
                        <div className="max-w-[300px] min-w-[300px] flex-1">
                            <SelectFormGroup
                                name="applyToDeposit"
                                label="Apply to Deposit"
                                options={applyToDepositOptions}
                                placeholder="Select deposit"
                                addClassName="w-full"
                            />
                        </div>
                        <div className="max-w-[300px] min-w-[300px] flex-1">
                            <InputTextFormGroup
                                name="maxDepositCount"
                                label="Max deposit count"
                                placeholder="Fill in max deposit count"
                                addClassName="w-full"
                            />
                        </div>
                    </>
                )}
            </div>

            <div className="flex flex-col gap-3">
                <h3 className="text-base font-semibold text-gray-900">Select Currencies</h3>
                <div className="max-w-[600px]">
                    <SelectableInput
                        options={availableCurrencies}
                        selectedValues={selectedCurrencies}
                        onSelect={onSelectedCurrenciesChange}
                        placeholder="Select currencies..."
                        disabled={loading}
                    />
                </div>
            </div>

            <DepositInfo
                name="currency"
                selectedCurrencies={selectedCurrencies}
                loading={loading}
                error={error}
            />
        </div>
    );
};

export default BonusConfiguration;
