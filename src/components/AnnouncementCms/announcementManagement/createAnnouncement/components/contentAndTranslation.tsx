'use client';
import { useState } from 'react';
import { Card } from 'primereact/card';
import { AnnouncementFormValues } from '@/types/announcementTypes';
import LanguageRemoveConfirmModal from '@/components/Modal/PromotionAndRewardModal/LanguageRemoveModal';
import { useField, useFormikContext } from 'formik';
import DynamicMultiSelectForm from '@/components/Forms/FormFields/DynamicMultiSelectForm';
import { InputTextFormGroup } from '@/components/Forms/FormFields/InputTextFormGroup';
import { RichTextEditor } from '@/components/Forms/FormFields/RichTextEditor';
import { UploadImageFormGroup } from '@/components/Forms/FormFields/UploadImageFormGroup';

const ContentAndTranslation = () => {
    const { values, setFieldValue } = useFormikContext<AnnouncementFormValues>();
    const [selectedLanguageField] = useField<string>({ name: 'selectedLanguage' });
    const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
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

    const [localLanguages, setLocalLanguages] = useState<string[]>(['en']);
    const [itemToRemove, setItemToRemove] = useState<string | null>(null);

    const confirmRemoveItem = () => {
        if (!itemToRemove) return;
        const updated = localLanguages.filter((v) => v !== itemToRemove);
        setLocalLanguages(updated);
        setItemToRemove(null);
        setIsModalOpen(false);
    };

    const discardRemoveItem = () => {
        setItemToRemove(null);
        setIsModalOpen(false);
    };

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
                />
            </div>
            <div className="min-w-[300px] flex-1 pt-5">
                <RichTextEditor
                    name={`content.${selectedLanguage}`}
                    label="Content"
                    placeholder="Enter Details Announcement Content"
                    contentClassName="h-[100px]"
                    required
                />
            </div>
            {values.scope !== 'ADMIN_PANEL' && (
                <>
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
                                    />
                                    <InputTextFormGroup
                                        name={`button.${selectedLanguage}.url`}
                                        label="Button URL"
                                        placeholder="https://example.com/get-started"
                                        addClassName="w-full"
                                        required
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </>
            )}
            <LanguageRemoveConfirmModal
                isOpen={isModalOpen}
                onOpenChange={setIsModalOpen}
                onConfirm={confirmRemoveItem}
                onDiscard={discardRemoveItem}
            />
        </Card>
    );
};

export default ContentAndTranslation;
