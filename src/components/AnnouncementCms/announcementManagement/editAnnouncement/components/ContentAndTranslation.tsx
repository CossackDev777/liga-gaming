'use client';

import { FC, useEffect } from 'react';
import { useField, useFormikContext } from 'formik';
import { Card } from 'primereact/card';
import DynamicMultiSelectForm from '@/components/Forms/FormFields/DynamicMultiSelectForm';
import { UploadImageFormGroup } from '@/components/Forms/FormFields/UploadImageFormGroup';
import { InputTextFormGroup } from '@/components/Forms/FormFields/InputTextFormGroup';
import { RichTextEditor } from '@/components/Forms/FormFields/RichTextEditor';

import { EditAnnouncementFormValues } from '@/types/announcementTypes';

type Props = {
    isExpired: boolean;
};

const ContentAndTranslation: FC<Props> = ({ isExpired }) => {
    const { values, setFieldValue } = useFormikContext<EditAnnouncementFormValues>();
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

    useEffect(() => {
        const languagesKeys = Object.keys(values.title);
        setFieldValue('languages', languagesKeys);
        setFieldValue('selectedLanguage', languagesKeys[0]);
        // We intentionally run this only on mount
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    return (
        <Card className="flex w-full min-w-[340px] flex-col rounded-xl bg-white p-5 shadow-md">
            <div className="flex items-center justify-between border-gray-200 pb-4">
                <h2 className="text-base font-medium text-gray-900">Content & Translation</h2>
            </div>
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
                    label="Title"
                    placeholder="Enter Announcement Title"
                    addClassName="w-full"
                    required
                    disabled={!isExpired}
                />
            </div>
            <div className="min-w-[300px] flex-1 pt-5">
                <RichTextEditor
                    name={`content.${selectedLanguage}`}
                    label="Content"
                    placeholder="Enter Details Announcement Content"
                    contentClassName="h-[100px]"
                    required
                    disabled={!isExpired}
                />
            </div>
            <div className="flex flex-wrap justify-start gap-5">
                <div className="min-w-[300px] flex-1 pt-5">
                    <UploadImageFormGroup
                        name={`image.${selectedLanguage}`}
                        label="Media Upload"
                        required
                        placeholder="Upload Announcement Image"
                    />
                </div>
                <div className="min-w-[300px] flex-1 pt-5">
                    <div className="flex h-full flex-col gap-5">
                        <h2 className="text-base font-medium text-gray-900">
                            Button Configuration
                        </h2>
                        <div className="flex h-full flex-col justify-between py-3">
                            <InputTextFormGroup
                                name={`button.${selectedLanguage}.text`}
                                label="Button Text"
                                placeholder="e.g., Learn More, Get Started, Close"
                                addClassName="w-full"
                                required
                                disabled={!isExpired}
                            />
                            <InputTextFormGroup
                                name={`button.${selectedLanguage}.url`}
                                label="Button URL"
                                placeholder="https://example.com/get-started"
                                addClassName="w-full"
                                required
                                disabled={!isExpired}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </Card>
    );
};

export default ContentAndTranslation;
