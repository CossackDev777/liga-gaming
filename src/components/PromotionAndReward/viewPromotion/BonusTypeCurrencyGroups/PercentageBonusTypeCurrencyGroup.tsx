import { CurrencyLimitPercentage } from '@/types/promotionManagementTypes';

interface PercentageBonusTypeCurrencyGroupProps {
    currencyLimits: CurrencyLimitPercentage[];
}

const PercentageBonusTypeCurrencyGroup = ({
    currencyLimits,
}: PercentageBonusTypeCurrencyGroupProps) => {
    return (
        <>
            {currencyLimits.map((limit, index) => (
                <div key={index} className="flex border-b border-gray-200 pb-4 last:border-b-0">
                    {/* Currency badge */}
                    <div className="mb-3 flex-1/5">
                        <span className="bg-primary rounded px-2 py-1 text-sm text-white">
                            {limit.currency_code}
                        </span>
                    </div>

                    <div className="flex flex-1/5 flex-col gap-2">
                        <p className="text-sm font-medium text-gray-600">Maximum Bonus Amount</p>
                        <p className="text-sm text-gray-800">{limit.max_bonus_amount}</p>
                    </div>

                    <div className="flex flex-1/5 flex-col gap-2">
                        <p className="text-sm font-medium text-gray-600">Minimum Deposit</p>
                        <p className="text-sm text-gray-800">{limit.min_deposit}</p>
                    </div>

                    <div className="flex flex-1/5 flex-col gap-2">
                        <p className="text-sm font-medium text-gray-600">Maximum Deposit</p>
                        <p className="text-sm text-gray-800">{limit.max_deposit}</p>
                    </div>

                    <div className="flex flex-1/5 flex-col gap-2">
                        <p className="text-sm font-medium text-gray-600">Status</p>
                        <p
                            className={`text-sm font-medium ${
                                limit.is_active ? 'text-green-600' : 'text-gray-500'
                            }`}
                        >
                            {limit.is_active ? 'Enabled' : 'Disabled'}
                        </p>
                    </div>
                </div>
            ))}
        </>
    );
};

export default PercentageBonusTypeCurrencyGroup;
