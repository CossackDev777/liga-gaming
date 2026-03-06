import React, { useEffect } from 'react';
import { useFormContext } from 'react-hook-form';

import {
    TiersComplexType,
    TiersCurrencyType,
    PromotionFormValues,
} from '@/types/promotionManagementTypes';
import DynamicMultiSelectForm from '@/components/HookForms/FormFields/DynamicMultiSelectForm';
import {
    FIXED_BONUS_TYPE_VALUE,
    FREE_SPIN_BONUS_TYPE_VALUE,
    PERCENTAGE_BONUS_TYPE_VALUE,
} from '@/utils/constants/promotion';

type CurrencyOption = {
    value: string;
    label: string;
    subLabel?: string;
};

type CurrencyMultiSelectFormProps = {
    name: 'currency';
    options: CurrencyOption[];
    title?: string;
    required?: boolean;
};

const defaultTier = (): TiersComplexType => ({
    bonusType: 'percentage',
    bonusPercentage: '10',
    maximumBonusAmount: '100',
    minAmount: '0',
    maxAmount: '100',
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

const CurrencyMultiSelectForm = ({
    name,
    options,
    title,
    required,
}: CurrencyMultiSelectFormProps) => {
    const { watch, setValue } = useFormContext<PromotionFormValues>();

    const currency = watch('currency');
    const bonusType = watch('bonusType');
    const internalName = `${name}-internal` as const;
    const currencyInternal = watch(internalName);

    useEffect(() => {
        if (!currencyInternal) return;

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

        const updated = currencyInternal.map((code) => {
            const existing = currency?.find((c) => c.currencyCode === code);
            return existing ?? makeDefaultFor(code);
        });

        if (JSON.stringify(updated) !== JSON.stringify(currency)) {
            setValue(name, updated as never, { shouldDirty: true });
        }
    }, [currencyInternal, bonusType, currency, name, setValue]);

    return (
        <DynamicMultiSelectForm
            name={`${name}-internal`}
            options={options}
            title={title}
            required={required}
        />
    );
};

export default CurrencyMultiSelectForm;
