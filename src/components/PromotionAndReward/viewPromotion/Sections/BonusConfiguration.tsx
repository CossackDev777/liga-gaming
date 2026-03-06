import { GetPromotionBonusDetailsResponse } from '@/types/promotionManagementTypes';
import PercentageBonusTypeCurrencyGroup from '../BonusTypeCurrencyGroups/PercentageBonusTypeCurrencyGroup';
import FixedBonusTypeCurrencyGroup from '../BonusTypeCurrencyGroups/FixedBonusTypeCurrencyGroup';
import TieredBonusTypeCurrencyGroup from '../BonusTypeCurrencyGroups/TieredBonusTypeCurrencyGroup';

interface BonusConfigurationProps {
    bonusData: GetPromotionBonusDetailsResponse | null;
}

const BonusConfiguration = ({ bonusData }: BonusConfigurationProps) => {
    if (!bonusData) {
        return (
            <div className="space-y-5">
                <h2 className="text-lg font-semibold">Bonus Configuration</h2>
                <p className="text-sm text-gray-500">No bonus configuration available</p>
            </div>
        );
    }

    const { bonus_structure_type, config } = bonusData;

    const getApplyToDepositLabel = (type: string): string => {
        const typeMap: Record<string, string> = {
            FIRST_DEPOSIT_ONLY: 'First Deposit',
            ALL_DEPOSITS: 'All Deposit',
        };
        return typeMap[type] || type;
    };

    const getBonusTypeLabel = (type: string): string => {
        const typeMap: Record<string, string> = {
            PERCENTAGE: 'Percentage',
            FIXED: 'Fixed',
            TIER: 'Tier',
            FREE_SPIN: 'Free Spin',
            CASH_BACK: 'Cash Back',
        };
        return typeMap[type] || type;
    };

    return (
        <div className="space-y-5">
            <h2 className="text-lg font-semibold">Bonus Configuration</h2>

            <div className="flex w-full flex-col gap-3">
                <p className="text-sm font-medium text-gray-600">Bonus Type</p>
                <p className="text-sm text-gray-800">{getBonusTypeLabel(bonus_structure_type)}</p>
            </div>

            <div className="flex gap-3">
                {/* Show bonus percentage only for percentage type */}
                {bonus_structure_type === 'PERCENTAGE' && (
                    <div className="flex flex-1 flex-col gap-3">
                        <p className="text-sm font-medium text-gray-600">Bonus Percentage</p>
                        <p className="text-sm text-gray-800">{config.bonus_percentage}%</p>
                    </div>
                )}

                {/* Show turnover multiplier for percentage and fixed types */}
                {(bonus_structure_type === 'PERCENTAGE' || bonus_structure_type === 'FIXED') && (
                    <div className="flex flex-1 flex-col gap-3">
                        <p className="text-sm font-medium text-gray-600">Turnover Multiplier</p>
                        <p className="text-sm text-gray-800">{config.turnover_multiplier}x</p>
                    </div>
                )}

                <div className="flex flex-1 flex-col gap-3">
                    <p className="text-sm font-medium text-gray-600">Expiry Days</p>
                    <p className="text-sm text-gray-800">{config.expiry_days}</p>
                </div>

                {/* Show bonus method only for tier type */}
                {bonus_structure_type === 'TIER' && (
                    <div className="flex flex-1 flex-col gap-3">
                        <p className="text-sm font-medium text-gray-600">Bonus Method</p>
                        <p className="text-sm text-gray-800">
                            {config.bonus_method.charAt(0).toUpperCase() +
                                config.bonus_method.slice(1).toLowerCase()}
                        </p>
                    </div>
                )}

                <div className="flex flex-1 flex-col gap-3">
                    <p className="text-sm font-medium text-gray-600">Max Claim Count</p>
                    <p className="text-sm text-gray-800">{config.max_claim_count}</p>
                </div>
            </div>

            <div className="flex w-full flex-col gap-3">
                <p className="text-sm font-medium text-gray-600">Apply to Deposit</p>
                <p className="text-sm text-gray-800">
                    {getApplyToDepositLabel(config.apply_to_deposit)}
                </p>
            </div>

            {/* Currencies - get unique currency codes */}
            <div className="flex flex-col gap-3">
                <p className="text-sm font-medium text-gray-600">Currency</p>
                <div className="flex flex-wrap items-center gap-1">
                    {bonus_structure_type === 'TIER'
                        ? Array.from(new Set(config.tier_levels.map((t) => t.currency_code))).map(
                              (currency, index) => (
                                  <p
                                      key={index}
                                      className="bg-primary rounded px-2 py-1 text-sm text-white"
                                  >
                                      {currency}
                                  </p>
                              ),
                          )
                        : config.currency_limits.map((limit, index) => (
                              <p
                                  key={index}
                                  className="bg-primary rounded px-2 py-1 text-sm text-white"
                              >
                                  {limit.currency_code}
                              </p>
                          ))}
                </div>
            </div>

            {/* Currency specific listings */}
            <div className="flex flex-col gap-4">
                {bonus_structure_type === 'PERCENTAGE' && (
                    <PercentageBonusTypeCurrencyGroup currencyLimits={config.currency_limits} />
                )}

                {bonus_structure_type === 'FIXED' && (
                    <FixedBonusTypeCurrencyGroup currencyLimits={config.currency_limits} />
                )}

                {bonus_structure_type === 'TIER' && (
                    <TieredBonusTypeCurrencyGroup
                        tierLevels={config.tier_levels}
                        bonusMethod={config.bonus_method}
                    />
                )}
            </div>
        </div>
    );
};

export default BonusConfiguration;
