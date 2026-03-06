'use client';
import { Card } from 'primereact/card';
import { useField, useFormikContext } from 'formik';
import DynamicMultiSelectForm from '@/components/Forms/FormFields/DynamicMultiSelectForm';
import { InputTextFormGroup } from '@/components/Forms/FormFields/InputTextFormGroup';
import { RichTextEditor } from '@/components/Forms/FormFields/RichTextEditor';
import { CmsFixContentFormValues } from '@/types/announcementCmsTypes';

const Languages = () => {
    const { setFieldValue } = useFormikContext<CmsFixContentFormValues>();
    const [selectedLanguageField] = useField<string>({ name: 'selectedLanguage' });
    const selectedLanguage = selectedLanguageField.value;
    type LanguageOption = {
        label: string;
        value: string;
        subLabel?: string;
    };

    const languageOptions: LanguageOption[] = [
        { label: 'English', subLabel: 'US', value: 'en' },
        { label: 'Thai', subLabel: 'ไทย', value: 'th' },
        { label: 'Chinese (Simplified)', subLabel: '中简', value: 'zh' },
    ];

    return (
        <Card className="flex w-full min-w-[340px] flex-col rounded-xl bg-white p-5 shadow-md">
            <div className="flex flex-wrap justify-start gap-5">
                <DynamicMultiSelectForm
                    name="languages"
                    options={languageOptions}
                    title="Languages"
                    required
                    selectable
                    selectedChipStyles="bg-blue-600/10 text-blue-600 border-blue-200"
                    onSelect={(value: string) => setFieldValue('selectedLanguage', value)}
                    selected={selectedLanguageField.value}
                    chipColor="bg-gray-100"
                />
            </div>
            <div className="max-w-[300px] min-w-[300px] flex-1 pt-5">
                <InputTextFormGroup
                    name={`title.${selectedLanguage}`}
                    label="Page Title"
                    placeholder="Enter Page Title"
                    addClassName="w-full"
                    required
                />
            </div>
            <div className="min-w-[300px] flex-1 pt-5">
                <RichTextEditor
                    name={`content.${selectedLanguage}`}
                    label="Content"
                    placeholder="Enter Details Page Content"
                    contentClassName="h-[200px]"
                />
            </div>
        </Card>
    );
};

export default Languages;
