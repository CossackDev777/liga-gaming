import React from 'react';
import { Control, FieldErrors } from 'react-hook-form';

import { VIPConfigurationFormData } from '@/components/PromotionAndReward/vipConfiguration/types';
import { FormNumberInput } from '@/components/HookForms/FormFields/FormNumberInput';

interface MonthlyTierRetentionSectionProps {
    control: Control<VIPConfigurationFormData>;
    errors: FieldErrors<VIPConfigurationFormData>;
    activeCurrency: string;
}

const MonthlyTierRetentionSection: React.FC<MonthlyTierRetentionSectionProps> = ({
    control,
    activeCurrency,
}) => {
    return (
        <div className="rounded-lg border border-gray-200 p-6">
            <h3 className="mb-4 text-lg font-semibold text-gray-800">
                Monthly Tier Retention Settings
            </h3>
            <FormNumberInput
                name="monthlyTierRetention.previousMonthTurnover"
                control={control}
                label={`Previous Month Turnover (${activeCurrency})`}
                parseAs="float"
            />
        </div>
    );
};

export default MonthlyTierRetentionSection;
