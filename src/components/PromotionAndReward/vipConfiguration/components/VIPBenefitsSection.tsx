import React from 'react';
import { Control, FieldErrors } from 'react-hook-form';

import { VIPConfigurationFormData } from '@/components/PromotionAndReward/vipConfiguration/types';
import { FormNumberInput } from '@/components/HookForms/FormFields/FormNumberInput';

interface VIPBenefitsSectionProps {
    control: Control<VIPConfigurationFormData>;
    errors: FieldErrors<VIPConfigurationFormData>;
    activeCurrency: string;
}

const VIPBenefitsSection: React.FC<VIPBenefitsSectionProps> = ({ control }) => {
    return (
        <div className="rounded-lg border border-gray-200 p-6">
            <h3 className="mb-4 text-lg font-semibold text-gray-800">VIP Benefits</h3>
            <div className="grid grid-cols-2 gap-4">
                <FormNumberInput
                    name="benefits.upgradeBonus"
                    control={control}
                    label="Upgrade Bonus"
                    parseAs="float"
                />

                <FormNumberInput
                    name="benefits.birthdayBonus"
                    control={control}
                    label="Birthday Bonus"
                    parseAs="float"
                />

                <FormNumberInput
                    name="benefits.dailyWithdrawAmount"
                    control={control}
                    label="Daily Withdraw Amount"
                    parseAs="float"
                />

                <FormNumberInput
                    name="benefits.dailyWithdrawLimit"
                    control={control}
                    label="Daily Withdraw Limit"
                    parseAs="int"
                />
            </div>
        </div>
    );
};

export default VIPBenefitsSection;
