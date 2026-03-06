import React from 'react';
import { Control, FieldErrors } from 'react-hook-form';

import { VIPConfigurationFormData } from '@/components/PromotionAndReward/vipConfiguration/types';
import { gameTypes } from '@/components/PromotionAndReward/vipConfiguration/constants';
import { FormNumberInput } from '@/components/HookForms/FormFields/FormNumberInput';

interface DailyCashRebateSectionProps {
    control: Control<VIPConfigurationFormData>;
    errors: FieldErrors<VIPConfigurationFormData>;
}

const gameTypeFieldMap: Record<string, keyof VIPConfigurationFormData['dailyCashRebate']> = {
    SPORTS: 'sportsbook',
    'LIVE CASINO': 'liveCasino',
    SLOT: 'slots',
    'E-SPORTS': 'esports',
    FISHING: 'fishing',
    ARCADE: 'arcade',
    COCKFLIGHT: 'cockflight',
    LOTTERY: 'lottery',
    'HORSE RACING': 'horseRacing',
    POKER: 'poker',
};

const DailyCashRebateSection: React.FC<DailyCashRebateSectionProps> = ({ control }) => {
    return (
        <div className="rounded-lg border border-gray-200 p-6">
            <h3 className="mb-4 text-lg font-semibold text-gray-800">Daily Cash Rebate (%)</h3>
            <div className="grid grid-cols-2 gap-4">
                {gameTypes.map((gameType) => {
                    const fieldName = gameTypeFieldMap[gameType];
                    return (
                        <FormNumberInput
                            key={gameType}
                            name={`dailyCashRebate.${fieldName}`}
                            control={control}
                            label={`${gameType} (%)`}
                            min={0}
                            max={100}
                            step={0.01}
                            parseAs="float"
                        />
                    );
                })}
            </div>
        </div>
    );
};

export default DailyCashRebateSection;
