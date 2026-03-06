import { FC, memo } from 'react';
import { useFormContext } from 'react-hook-form';

import { InputTextFormGroup } from '@/components/HookForms/FormFields/InputTextFormGroup';
import { PromotionFormValues } from '@/types/promotionManagementTypes';

type SingleDepositInfoProps = {
    index: number;
    currencyCode: string;
};

const SingleDepositInfo: FC<SingleDepositInfoProps> = ({ index, currencyCode }) => {
    const { watch } = useFormContext<PromotionFormValues>();

    const bonusType = watch('bonusType');

    return (
        <div className="flex w-full items-start gap-5 pt-4 pb-5">
            <span className="mt-5 rounded-md bg-blue-600 px-2 py-1 text-sm text-white">
                {currencyCode.toUpperCase()}
            </span>

            <div className="flex flex-wrap items-start gap-8">
                {bonusType === 'percentage' && (
                    <>
                        <div className="flex-1/4">
                            <InputTextFormGroup
                                name={`currency.${index}.bonusAmount`}
                                label="Maximum Bonus Amount"
                                placeholder="Enter amount"
                                type="number"
                            />
                        </div>
                        <div className="flex-1/4">
                            <InputTextFormGroup
                                name={`currency.${index}.minimumDeposit`}
                                label="Minimum Deposit"
                                placeholder="Enter amount"
                                type="number"
                            />
                        </div>
                        <div className="flex-1/4">
                            <InputTextFormGroup
                                name={`currency.${index}.maximumDeposit`}
                                label="Maximum Deposit"
                                placeholder="Enter amount"
                                type="number"
                            />
                        </div>
                    </>
                )}

                {bonusType === 'fixed' && (
                    <>
                        <div className="flex-1/4">
                            <InputTextFormGroup
                                name={`currency.${index}.bonusAmount`}
                                label="Bonus Amount"
                                placeholder="Enter amount"
                                type="number"
                            />
                        </div>
                        <div className="flex-1/4">
                            <InputTextFormGroup
                                name={`currency.${index}.minimumDeposit`}
                                label="Minimum Deposit"
                                placeholder="Enter amount"
                                type="number"
                            />
                        </div>
                    </>
                )}

                {bonusType === 'freeSpin' && (
                    <>
                        <div className="flex-1/4">
                            <InputTextFormGroup
                                name={`currency.${index}.spinValue`}
                                label="Spin Value"
                                placeholder="Enter spin value"
                                type="number"
                            />
                        </div>
                        <div className="flex-1/4">
                            <InputTextFormGroup
                                name={`currency.${index}.minimumDeposit`}
                                label="Minimum Deposit"
                                placeholder="Enter amount"
                                type="number"
                            />
                        </div>
                        <div className="flex-1/4">
                            <InputTextFormGroup
                                name={`currency.${index}.maximumWin`}
                                label="Maximum Wining From Spin"
                                placeholder="Enter amount"
                                type="number"
                            />
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default memo(SingleDepositInfo);
