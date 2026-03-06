'use client';
import { Card } from 'primereact/card';
import { useField, useFormikContext } from 'formik';
import DynamicMultiSelectForm from '@/components/Forms/FormFields/DynamicMultiSelectForm';
import { InputTextFormGroup } from '@/components/Forms/FormFields/InputTextFormGroup';
import { RichTextEditor } from '@/components/Forms/FormFields/RichTextEditor';
import { CmsVipSystemFormValues } from '@/types/vipSystemTypes';

const Languages = () => {
    const { setFieldValue } = useFormikContext<CmsVipSystemFormValues>();
    const [selectedLanguageField] = useField<string>({ name: 'selectedLanguage' });
    const selectedLanguage = selectedLanguageField.value;
    const [tierField] = useField<string>('vip_tier');
    const selectedTier = tierField.value;
    const tiers = ['BRONZE', 'SILVER', 'GOLD', 'PLATINUM', 'BLACK'] as const;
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
            <div className="mb-5 flex gap-3">
                {tiers.map((tier) => {
                    const isActive = selectedTier === tier;

                    return (
                        <button
                            key={tier}
                            type="button"
                            onClick={() => setFieldValue('vip_tier', tier)}
                            className={`pb-2 text-lg font-medium transition-colors ${isActive ? 'text-blue-600' : 'text-gray-600 hover:text-gray-800'} `}
                        >
                            {tier.charAt(0) + tier.slice(1).toLowerCase()}
                            {isActive && (
                                <div className="mt-1 h-[3px] w-full rounded bg-blue-600"></div>
                            )}
                        </button>
                    );
                })}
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
