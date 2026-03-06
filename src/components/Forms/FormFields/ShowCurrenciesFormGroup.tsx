import { useState, useEffect, useCallback, useMemo } from 'react';
import { useFormikContext, ErrorMessage } from 'formik';
import { useTranslations } from 'next-intl';
import { fetchCurrencyOptions } from '@/data/api/Tenant/tenantManagementTable';
import { MultiSelectFormField } from './MultiSelectFormGroup';

interface FormValues {
  [key: string]: string | string[] | undefined;
  add_currency?: string;
}

interface ShowCurrenciesFormGroupProps {
  name: string;
  label: string;
  initialCurrencies: string[];
}
export const ShowCurrenciesFormGroup = ({
  name,
  initialCurrencies,
}: ShowCurrenciesFormGroupProps) => {
  const { values, setFieldValue } = useFormikContext<FormValues>();
  const [currencyOptions, setCurrencyOptions] = useState<string[]>([]);
  const t = useTranslations('tenantManagement');

  const currencyGroup: string[] = useMemo(() => {
    return (values[name] as string[]) || [];
  }, [values, name]);

  const loadData = useCallback(async () => {
    const currencies = await fetchCurrencyOptions();
    setCurrencyOptions(currencies);
  }, []);

  useEffect(() => {
    if ((!currencyGroup || currencyGroup.length === 0) && initialCurrencies?.length) {
      setFieldValue(name, initialCurrencies);
    }
  }, [initialCurrencies, name, currencyGroup, setFieldValue]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    const addCurrency = values.add_currency;
    const currentCurrencies = (values[name] as string[]) || [];

    if (addCurrency && !currentCurrencies.includes(addCurrency)) {
      setFieldValue(name, [...currentCurrencies, addCurrency]);
    }
  }, [values.add_currency, values, name, setFieldValue]);

  return (
    <div className="space-y-2">
      <MultiSelectFormField
        name="accepted_currencies"
        label=""
        options={currencyOptions.map((currencyOption) => ({
          label: currencyOption,
          value: currencyOption,
        }))}
        placeholder={t('inputfield.title.add_currency')}
      />
      <ErrorMessage name={name} component="div" className="text-sm text-red-500" />
    </div>
  );
};
