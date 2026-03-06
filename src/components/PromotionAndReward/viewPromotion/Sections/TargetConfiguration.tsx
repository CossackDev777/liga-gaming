'use client';

import { GetPromotionTargetDetailsResponse } from '@/types/promotionManagementTypes';
import NewUserMark from '../NewUserMark';
import VipLevels from '../VipLevels';

interface TargetConfigurationProps {
    targetData: GetPromotionTargetDetailsResponse | null;
}

const getFrequencyRestrictionLabel = (type: string): string => {
    const typeMap: Record<string, string> = {
        ONCE_PER_LIFE_TIME: 'Once Per Lifetime',
        UNLIMITED: 'Unlimited',
    };
    return typeMap[type] || type;
};

const TargetConfiguration = ({ targetData }: TargetConfigurationProps) => {
    return (
        <>
            {targetData && (
                <div className="space-y-8">
                    <h2 className="text-lg font-semibold">Target Configuration</h2>

                    {/* New User Mark */}
                    {targetData.is_new_user_only && <NewUserMark />}

                    {/* VIP Levels */}
                    {targetData.vip_levels && targetData.vip_levels.length > 0 && (
                        <VipLevels levels={targetData.vip_levels} />
                    )}

                    {/* Total Claims, Claims per User, Frequency */}
                    <div className="flex gap-3">
                        <div className="flex flex-1 flex-col gap-3">
                            <p className="text-sm font-medium text-gray-600">
                                Total Claims Allowed
                            </p>
                            <p className="text-sm text-gray-800">
                                {targetData.total_claims_allowed || 'Unlimited'}
                            </p>
                        </div>

                        <div className="flex flex-1 flex-col gap-3">
                            <p className="text-sm font-medium text-gray-600">Claims Per User</p>
                            <p className="text-sm text-gray-800">{targetData.claims_per_user}</p>
                        </div>

                        <div className="flex flex-1 flex-col gap-3">
                            <p className="text-sm font-medium text-gray-600">
                                Frequency Restriction
                            </p>
                            <p className="text-sm text-gray-800">
                                {getFrequencyRestrictionLabel(targetData.frequency_restriction)}
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default TargetConfiguration;
