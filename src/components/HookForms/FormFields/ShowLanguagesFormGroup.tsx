import { useState, useEffect, useCallback, useMemo } from 'react';
import { useFormikContext, ErrorMessage } from 'formik';
import { useTranslations } from 'next-intl';
import { fetchLanguageOptions } from '@/data/api/Tenant/tenantManagementTable';
import { MultiSelectFormField } from './MultiSelectFormGroup';

interface FormValues {
    [key: string]: string | string[] | undefined;
    add_language?: string;
}

interface ShowLanguagesFormGroupProps {
    name: string;
    label: string;
    initialLanguages: string[];
}
export const ShowLanguagesFormGroup = ({ name, initialLanguages }: ShowLanguagesFormGroupProps) => {
    const { values, setFieldValue } = useFormikContext<FormValues>();
    const [languageOptions, setLanguageOptions] = useState<string[]>([]);
    const t = useTranslations('tenantManagement');

    const languageGroup: string[] = useMemo(() => {
        return (values[name] as string[]) || [];
    }, [values, name]);

    const loadData = useCallback(async () => {
        const languages = await fetchLanguageOptions();
        setLanguageOptions(languages);
    }, []);

    useEffect(() => {
        if ((!languageGroup || languageGroup.length === 0) && initialLanguages?.length) {
            setFieldValue(name, initialLanguages);
        }
    }, [initialLanguages, name, languageGroup, setFieldValue]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    useEffect(() => {
        const addLanguage = values.add_language;
        const currentLanguages = (values[name] as string[]) || [];

        if (addLanguage && !currentLanguages.includes(addLanguage)) {
            setFieldValue(name, [...currentLanguages, addLanguage]);
        }
    }, [values.add_language, values, name, setFieldValue]);

    return (
        <div className="space-y-2">
            <MultiSelectFormField
                name="accepted_currencies"
                label=""
                options={languageOptions.map((languageOption) => ({
                    label: languageOption,
                    value: languageOption,
                }))}
                placeholder={t('inputfield.title.add_language')}
            />
            <ErrorMessage name={name} component="div" className="text-sm text-red-500" />
        </div>
    );
};
