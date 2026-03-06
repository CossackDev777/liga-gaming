import React from 'react';
import { Control, FieldErrors } from 'react-hook-form';

import { VIPConfigurationFormData } from '@/components/PromotionAndReward/vipConfiguration/types';
import { FormNumberInput } from '@/components/HookForms/FormFields/FormNumberInput';

interface LevelUpRequirementsSectionProps {
    control: Control<VIPConfigurationFormData>;
    errors: FieldErrors<VIPConfigurationFormData>;
    activeCurrency: string;
}

const LevelUpRequirementsSection: React.FC<LevelUpRequirementsSectionProps> = ({
    control,
    activeCurrency,
}) => {
    return (
        <div className="rounded-lg border border-gray-200 p-6">
            <h3 className="mb-4 text-lg font-semibold text-gray-800">Level-Up Requirements</h3>
            <FormNumberInput
                name="levelUpRequirements.monthlyAccumulatedDeposit"
                control={control}
                label={`Monthly Accumulated Deposit (${activeCurrency})`}
                parseAs="float"
            />
        </div>
    );
};

export default LevelUpRequirementsSection;
