import { useState, useEffect, useRef } from 'react';
import { useFormContext } from 'react-hook-form';

import { PromotionFormValuesTiered, TiersComplexType } from '@/types/promotionManagementTypes';
import TierCard from '@/components/PromotionAndReward/createPromotion/bonusConfiguration/TierCard';
import CurrencyRemoveModal from '@/components/Modal/PromotionAndRewardModal/CurrencyRemoveModal';

const TierGroup = ({
    currencyCode,
    currencyIndex,
}: {
    currencyCode: string;
    currencyIndex: number;
}) => {
    const {
        watch,
        setValue,
        formState: { errors },
    } = useFormContext<PromotionFormValuesTiered>();
    const currency = watch('currency');
    console.log('currency', currency);
    const bonusMethod = watch('bonusMethod') as 'percentage' | 'fixed';
    const previousBonusMethodRef = useRef<'percentage' | 'fixed' | null>(null);

    const [tierCount, setTierCount] = useState<number>(1);
    const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
    console.log('errors', errors);
    const currencyError = errors?.currency?.[currencyIndex];
    const tierError =
        currencyError?.tiers?.message ||
        (errors as { currency?: { root?: { message?: string } } }).currency?.root?.message;
    console.log('tierError', tierError);
    const {
        formState: { isSubmitted },
    } = useFormContext();

    // Convert tiers when bonusMethod changes
    useEffect(() => {
        if (previousBonusMethodRef.current === null) {
            previousBonusMethodRef.current = bonusMethod;
            return;
        }
        console.log(1);
        if (previousBonusMethodRef.current !== bonusMethod) {
            console.log(2);
            const convertTier = (tier: TiersComplexType): TiersComplexType => {
                const baseFields = {
                    minAmount: tier.minAmount || '0',
                    maxAmount: tier.maxAmount || '100',
                    active: true,
                };

                if (bonusMethod === 'percentage') {
                    return {
                        bonusType: 'percentage' as const,
                        bonusPercentage: '10',
                        maximumBonusAmount: '100',
                        ...baseFields,
                    };
                } else {
                    return {
                        bonusType: 'fixed' as const,
                        bonusAmount: '10',
                        ...baseFields,
                    };
                }
            };

            const currentCurrency = currency[currencyIndex];
            if (currentCurrency) {
                const convertedTiers = currentCurrency.tiers.map(convertTier);
                setValue(`currency.${currencyIndex}.tiers`, convertedTiers, { shouldDirty: true });
            }

            previousBonusMethodRef.current = bonusMethod;
        }
    }, [bonusMethod, currencyIndex, currency, setValue]);

    const createNewTier = (): TiersComplexType => {
        if (bonusMethod === 'percentage') {
            return {
                bonusType: 'percentage' as const,
                bonusPercentage: '',
                maximumBonusAmount: '',
                minAmount: '',
                maxAmount: '',
                active: true,
            };
        } else {
            return {
                bonusType: 'fixed' as const,
                bonusAmount: '',
                minAmount: '',
                maxAmount: '',
                active: true,
            };
        }
    };

    const addTier = () => {
        const foundCurrency = currency[currencyIndex];
        const newTier = createNewTier();

        setTierCount((prev) => prev + 1);
        setValue(`currency.${currencyIndex}.tiers`, [...foundCurrency.tiers, newTier], {
            shouldDirty: true,
        });
    };

    const removeTier = (tierIndex: number) => {
        const foundCurrency = currency[currencyIndex];

        if (foundCurrency.tiers.length === 1) {
            setIsModalOpen(true);
            return;
        }

        const nextTiers = foundCurrency.tiers.filter((_, i) => i !== tierIndex);

        setValue(`currency.${currencyIndex}.tiers`, nextTiers, { shouldDirty: true });
        setTierCount((prev) => Math.max(0, prev - 1));
    };

    return (
        <div className="mt-4 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
                <span className="rounded-md bg-blue-600 px-2 py-1 text-sm text-white">
                    {currencyCode.toUpperCase()}
                </span>
                <div className="flex items-center gap-2">
                    {Array.from({ length: tierCount }).map((_, i) => (
                        <div
                            className="inline-flex h-8 w-full items-center justify-center gap-3 rounded bg-gray-200 px-4 py-1 whitespace-nowrap outline-1 -outline-offset-1 outline-gray-300"
                            key={i}
                        >
                            <span className="font-work-sans flex text-base leading-6 font-normal text-gray-900">
                                Tier {i + 1}
                            </span>
                        </div>
                    ))}
                    <button
                        className="inline-flex h-8 w-full cursor-pointer items-center justify-center gap-2 rounded bg-blue-600/10 px-3 py-1 whitespace-nowrap outline-1 -outline-offset-[0.5px] outline-[#2463eb1f]"
                        type="button"
                        onClick={addTier}
                    >
                        <span className="font-work-sans text-base leading-6 font-medium text-blue-600">
                            + Add Tier
                        </span>
                    </button>
                </div>
            </div>

            <div className="flex flex-col items-center justify-center gap-4">
                {currency[currencyIndex].tiers.map((_, i) => (
                    <TierCard
                        key={i}
                        onRemove={() => removeTier(i)}
                        tierNumber={i + 1}
                        currencyIndex={currencyIndex}
                        tierIndex={i}
                    />
                ))}
            </div>

            {isSubmitted && tierError && (
                <div className="rounded-md border border-red-200 bg-red-50 p-3">
                    <div className="flex-1">
                        <p className="text-sm font-medium text-red-800">Tier Validation Error</p>
                        <p className="mt-1 text-sm text-red-700">{tierError}</p>
                    </div>
                </div>
            )}

            <CurrencyRemoveModal
                open={isModalOpen}
                onOpenChange={() => setIsModalOpen((prev) => !prev)}
                onClose={() => setIsModalOpen((prev) => !prev)}
            />
        </div>
    );
};

export default TierGroup;
