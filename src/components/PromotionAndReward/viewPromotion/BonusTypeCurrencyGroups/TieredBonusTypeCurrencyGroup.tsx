import { TierLevel } from '@/types/promotionManagementTypes';

interface TieredBonusTypeCurrencyGroupProps {
    tierLevels: TierLevel[];
    bonusMethod: 'FIXED' | 'PERCENTAGE';
}

const TieredBonusTypeCurrencyGroup = ({
    tierLevels,
    bonusMethod,
}: TieredBonusTypeCurrencyGroupProps) => {
    // Group tier levels by currency
    const tiersByCurrency = tierLevels.reduce(
        (acc, tier) => {
            if (!acc[tier.currency_code]) {
                acc[tier.currency_code] = [];
            }
            acc[tier.currency_code].push(tier);
            return acc;
        },
        {} as Record<string, TierLevel[]>,
    );

    return (
        <>
            {Object.entries(tiersByCurrency).map(([currency, tiers]) => (
                <div key={currency} className="flex flex-col gap-3">
                    {/* Currency badge and tier indicators */}
                    <div className="flex items-center justify-between gap-2">
                        <span className="bg-primary rounded px-2 py-1 text-sm text-white">
                            {currency}
                        </span>
                        <div className="flex items-center gap-2">
                            {tiers.map((tier, tierIndex) => (
                                <div
                                    key={tierIndex}
                                    className="inline-flex h-8 items-center justify-center gap-3 rounded bg-gray-200 px-4 py-1 whitespace-nowrap"
                                >
                                    <span className="text-base font-normal text-gray-900">
                                        Tier {tier.tier_level}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Tier cards */}
                    {tiers.map((tier, tierIndex) => (
                        <div key={tierIndex} className="rounded-lg border border-gray-200 p-4">
                            <div className="mb-3 flex items-center gap-2">
                                <div className="flex size-6 items-center justify-center rounded-full bg-blue-600">
                                    <span className="text-xs font-medium text-white">
                                        {tier.tier_level}
                                    </span>
                                </div>
                                <div className="text-lg font-semibold text-gray-800">
                                    Tier {tier.tier_level}
                                </div>
                            </div>

                            <div className="flex flex-wrap gap-5">
                                <div className="flex flex-1 flex-col gap-2">
                                    <p className="text-sm font-medium text-gray-600">
                                        Min Deposit Amount
                                    </p>
                                    <p className="text-sm text-gray-800">{tier.min_deposit}</p>
                                </div>

                                <div className="flex flex-1 flex-col gap-2">
                                    <p className="text-sm font-medium text-gray-600">
                                        Max Deposit Amount
                                    </p>
                                    <p className="text-sm text-gray-800">{tier.max_deposit}</p>
                                </div>

                                {/* Percentage method fields */}
                                {bonusMethod === 'PERCENTAGE' && tier.bonus_percentage && (
                                    <div className="flex flex-1 flex-col gap-2">
                                        <p className="text-sm font-medium text-gray-600">
                                            Bonus Percentage
                                        </p>
                                        <p className="text-sm text-gray-800">
                                            {tier.bonus_percentage}%
                                        </p>
                                    </div>
                                )}

                                {/* Fixed method fields */}
                                {bonusMethod === 'FIXED' && tier.bonus_amount && (
                                    <div className="flex flex-1 flex-col gap-2">
                                        <p className="text-sm font-medium text-gray-600">
                                            Bonus Amount
                                        </p>
                                        <p className="text-sm text-gray-800">{tier.bonus_amount}</p>
                                    </div>
                                )}

                                <div className="flex flex-1 flex-col gap-2">
                                    <p className="text-sm font-medium text-gray-600">Active</p>
                                    <p
                                        className={`text-sm font-medium ${
                                            tier.is_active ? 'text-green-600' : 'text-gray-500'
                                        }`}
                                    >
                                        {tier.is_active ? 'Enabled' : 'Disabled'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ))}
        </>
    );
};

export default TieredBonusTypeCurrencyGroup;
