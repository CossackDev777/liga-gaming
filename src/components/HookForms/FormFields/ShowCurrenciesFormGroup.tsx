import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { useTranslations } from 'next-intl';
import { fetchCurrencyOptions } from '@/data/api/Tenant/tenantManagementTable';
import { MultiSelectFormField } from './MultiSelectFormGroup';
interface ShowCurrenciesFormGroupProps {
    name: string;
    label: string;
    initialCurrencies: string[];
}

export const ShowCurrenciesFormGroup = ({
    name,
    initialCurrencies,
}: ShowCurrenciesFormGroupProps) => {
    const {
        setValue,
        control,
        getValues,
        formState: { errors },
    } = useFormContext();
    const [currencyOptions, setCurrencyOptions] = useState<string[]>([]);
    const t = useTranslations('tenantManagement');

    const currencyGroup = useWatch({ control, name }) as string[] | undefined;
    const addCurrency = useWatch({ control, name: 'add_currency' }) as string | undefined;

    const loadData = useCallback(async () => {
        const currencies = await fetchCurrencyOptions();
        setCurrencyOptions(currencies);
    }, []);

    const hasInitialized = useRef(false);

    useEffect(() => {
        if (hasInitialized.current) return;
        if (!currencyGroup?.length && initialCurrencies?.length) {
            setValue(name, [...initialCurrencies]);
        }
        hasInitialized.current = true;
    }, [currencyGroup, initialCurrencies, name, setValue]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    useEffect(() => {
        if (addCurrency) {
            const currentCurrencies = (getValues(name) as string[]) || [];
            if (!currentCurrencies.includes(addCurrency)) {
                setValue(name, [...currentCurrencies, addCurrency]);
            }
        }
    }, [addCurrency, getValues, name, setValue]);

    const options = useMemo(
        () =>
            currencyOptions.map((currencyOption) => ({
                label: currencyOption,
                value: currencyOption,
            })),
        [currencyOptions],
    );
    return (
        <div className="space-y-2">
            <MultiSelectFormField
                name={name}
                label=""
                options={options}
                placeholder={t('inputfield.title.add_currency')}
            />

            {errors[name]?.message && (
                <div className="text-sm text-red-500">{String(errors[name]?.message)}</div>
            )}
        </div>
    );
};
