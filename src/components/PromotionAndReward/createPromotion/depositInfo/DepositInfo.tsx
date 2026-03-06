'use client';

import { FC, memo, useEffect, useRef } from 'react';
import { useFormContext } from 'react-hook-form';

import {
    PromotionFormValues,
    TiersComplexType,
    TiersCurrencyType,
} from '@/types/promotionManagementTypes';
import TierGroup from '@/components/PromotionAndReward/createPromotion/bonusConfiguration/TierGroup';
import SingleDepositInfo from '@/components/PromotionAndReward/createPromotion/depositInfo/SingleDepositInfo';
import {
    FIXED_BONUS_TYPE_VALUE,
    FREE_SPIN_BONUS_TYPE_VALUE,
    PERCENTAGE_BONUS_TYPE_VALUE,
} from '@/utils/constants/promotion';

type DepositInfoProps = {
    name: 'currency';
    selectedCurrencies: string[];
    loading: boolean;
    error: string | null;
};

const defaultTier = (): TiersComplexType => ({
    bonusType: 'percentage',
    bonusPercentage: '10',
    maximumBonusAmount: '100',
    minAmount: '0',
    maxAmount: '100',
    active: true,
});

const defaultTieredCurrency = (code: string): TiersCurrencyType => ({
    currencyCode: code,
    tiers: [defaultTier()],
});

const defaultPercentageCurrency = (code: string) => ({
    ...PERCENTAGE_BONUS_TYPE_VALUE,
    currencyCode: code,
});

const defaultFixedCurrency = (code: string) => ({
    ...FIXED_BONUS_TYPE_VALUE,
    currencyCode: code,
});

const defaultFreeSpinCurrency = (code: string) => ({
    ...FREE_SPIN_BONUS_TYPE_VALUE,
    currencyCode: code,
});

const DepositInfo: FC<DepositInfoProps> = ({
    name,
    selectedCurrencies,
    loading,
    error,
}: DepositInfoProps) => {
    const {
        watch,
        setValue,
        trigger,
        formState: { errors, isSubmitted },
    } = useFormContext<PromotionFormValues>();
    const currency = watch('currency');
    const bonusType = watch('bonusType');
    const previousBonusType = useRef<string | null>(null);
    const currencyError = (errors.currency as { root: { message: string } })?.root?.message;

    useEffect(() => {
        if (!selectedCurrencies?.length) {
            if (currency && currency.length > 0) {
                setValue(name, [] as never, { shouldDirty: true });
            }
            return;
        }

        const makeDefaultFor = (code: string) => {
            switch (bonusType) {
                case 'tiered':
                    return defaultTieredCurrency(code);
                case 'percentage':
                    return defaultPercentageCurrency(code);
                case 'fixed':
                    return defaultFixedCurrency(code);
                case 'freeSpin':
                    return defaultFreeSpinCurrency(code);
            }
        };

        const bonusTypeChanged =
            previousBonusType.current !== null && previousBonusType.current !== bonusType;

        const initializedCurrencies = selectedCurrencies.map((code) => {
            const existing = currency?.find((c) => c.currencyCode === code);
            if (bonusTypeChanged) {
                return makeDefaultFor(code);
            }
            return existing ?? makeDefaultFor(code);
        });

        const currentCurrencyCodes =
            currency
                ?.map((c) => c.currencyCode)
                .sort()
                .join(',') || '';
        const selectedCurrencyCodes = selectedCurrencies.sort().join(',');
        const currenciesChanged = currentCurrencyCodes !== selectedCurrencyCodes;

        if (!currency || currency.length === 0 || bonusTypeChanged || currenciesChanged) {
            setValue(name, initializedCurrencies as never, { shouldDirty: true });
            previousBonusType.current = bonusType;
            if (isSubmitted) {
                void trigger();
            }
        }
    }, [bonusType, name, currency, setValue, selectedCurrencies, trigger, isSubmitted]);

    if (loading) return <div>Loading currencies...</div>;
    if (error) return <div>{error}</div>;

    if (!selectedCurrencies || selectedCurrencies.length === 0) {
        return (
            <div className="flex flex-col pt-4">
                <p className="text-sm text-gray-500">
                    Please select currencies to configure deposit information.
                </p>
            </div>
        );
    }

    return (
        <div className="flex flex-col pt-4">
            {bonusType !== 'tiered' && currencyError && (
                <div className="mb-4 rounded-md border border-red-200 bg-red-50 p-3">
                    <div className="flex-1">
                        <p className="text-sm font-medium text-red-800">
                            Currency Validation Error
                        </p>
                        <p className="mt-1 text-sm text-red-700">{currencyError}</p>
                    </div>
                </div>
            )}
            {currency?.map(({ currencyCode }, index) => (
                <div key={currencyCode}>
                    {bonusType !== 'tiered' ? (
                        <SingleDepositInfo index={index} currencyCode={currencyCode} />
                    ) : (
                        <TierGroup currencyCode={currencyCode} currencyIndex={index} />
                    )}
                    {index < currency.length - 1 && (
                        <div className="my-4 h-px w-full bg-gray-200" />
                    )}
                </div>
            ))}
        </div>
    );
};

export default memo(DepositInfo);
