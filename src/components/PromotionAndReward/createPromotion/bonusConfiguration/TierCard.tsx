import { FC } from 'react';
import { Trash2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useFormContext } from 'react-hook-form';
import { PromotionFormValuesTiered } from '@/types/promotionManagementTypes';

type TierCardProps = {
    onRemove: () => void;
    tierNumber: number;
    currencyIndex: number;
    tierIndex: number;
};

const inputClassNames =
    'font-work-sans h-10 rounded-md bg-gray-50 px-3 py-[11px] text-[14px] font-normal text-neutral-700 border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent';

const bonusTypeTypes = [
    { value: 'percentage' as const, label: 'Percentage' },
    { value: 'fixed' as const, label: 'Fixed' },
];

const TierCard: FC<TierCardProps> = ({ onRemove, tierNumber, currencyIndex, tierIndex }) => {
    const { watch, setValue } = useFormContext<PromotionFormValuesTiered>();
    const currency = watch('currency');
    const tier = currency[currencyIndex].tiers[tierIndex];

    return (
        <div className="inline-flex h-full w-full flex-col items-start justify-start gap-[13px] rounded-lg p-4 outline-1 -outline-offset-1 outline-gray-300">
            <div className="inline-flex w-full items-start justify-between">
                <div className="flex items-center gap-2">
                    <div className="flex h-5 w-5 items-center justify-center gap-2 rounded-full bg-blue-600 p-2">
                        <span className="text-white">{tierNumber}</span>
                    </div>
                    <div className="font-work-sans text-[18px] leading-6 font-semibold text-[var(--800,#424242)]">
                        Tier {tierNumber}
                    </div>
                </div>
                <button type="button" onClick={onRemove}>
                    <Trash2 className="h-6 w-6 cursor-pointer text-red-500" />
                </button>
            </div>
            <div className="inline-flex w-full items-start justify-start gap-8">
                <div className="flex items-start justify-start gap-[13px]">
                    <div className="inline-flex w-[140px] flex-col gap-3">
                        <div className="font-work-sans text-[14px] leading-6 font-medium text-gray-600">
                            Min Amount
                        </div>
                        <Input
                            type="number"
                            value={tier.minAmount}
                            onChange={(e) =>
                                setValue(
                                    `currency.${currencyIndex}.tiers.${tierIndex}.minAmount`,
                                    e.target.value,
                                    { shouldDirty: true },
                                )
                            }
                            className={inputClassNames}
                        />
                    </div>
                    <div className="inline-flex w-[140px] flex-col gap-3">
                        <div className="font-work-sans text-[14px] leading-6 font-medium text-gray-600">
                            Max Amount
                        </div>
                        <Input
                            type="number"
                            value={tier.maxAmount}
                            onChange={(e) =>
                                setValue(
                                    `currency.${currencyIndex}.tiers.${tierIndex}.maxAmount`,
                                    e.target.value,
                                    { shouldDirty: true },
                                )
                            }
                            className={inputClassNames}
                        />
                    </div>
                </div>
                <div className="flex flex-1 items-start justify-start gap-20">
                    <div className="inline-flex flex-col gap-3 pl-8">
                        <div className="font-work-sans text-[14px] font-medium text-gray-600">
                            Bonus Type
                        </div>
                        <div className="flex flex-col gap-2">
                            {bonusTypeTypes.map(({ value, label }) => (
                                <label
                                    key={value}
                                    className="flex cursor-pointer items-center gap-2 text-sm text-gray-700"
                                >
                                    <input
                                        type="radio"
                                        checked={tier.bonusType === value}
                                        onChange={() =>
                                            setValue(
                                                `currency.${currencyIndex}.tiers.${tierIndex}.bonusType`,
                                                value,
                                                { shouldDirty: true },
                                            )
                                        }
                                    />
                                    <span>{label}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    {tier.bonusType === 'percentage' ? (
                        <div className="flex flex-wrap items-center gap-8">
                            <div className="inline-flex w-[326px] flex-col gap-3">
                                <div className="font-work-sans text-[14px] font-medium text-gray-600">
                                    Bonus Percentage
                                </div>
                                <Input
                                    type="number"
                                    value={tier.bonusPercentage || ''}
                                    onChange={(e) =>
                                        setValue(
                                            `currency.${currencyIndex}.tiers.${tierIndex}.bonusPercentage`,
                                            e.target.value,
                                            { shouldDirty: true },
                                        )
                                    }
                                    className={inputClassNames}
                                />
                            </div>

                            <div className="inline-flex w-[326px] flex-col gap-3">
                                <div className="font-work-sans text-[14px] font-medium text-gray-600">
                                    Maximum Bonus Amount
                                </div>
                                <Input
                                    type="number"
                                    value={tier.maximumBonusAmount || ''}
                                    onChange={(e) =>
                                        setValue(
                                            `currency.${currencyIndex}.tiers.${tierIndex}.maximumBonusAmount`,
                                            e.target.value,
                                            { shouldDirty: true },
                                        )
                                    }
                                    className={inputClassNames}
                                />
                            </div>
                        </div>
                    ) : (
                        <div className="flex items-center gap-8">
                            <div className="inline-flex w-[326px] flex-col gap-3">
                                <div className="font-work-sans text-[14px] font-medium text-gray-600">
                                    Bonus Amount
                                </div>
                                <Input
                                    type="number"
                                    value={tier.bonusAmount || ''}
                                    onChange={(e) =>
                                        setValue(
                                            `currency.${currencyIndex}.tiers.${tierIndex}.bonusAmount`,
                                            e.target.value,
                                            { shouldDirty: true },
                                        )
                                    }
                                    className={inputClassNames}
                                />
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default TierCard;
