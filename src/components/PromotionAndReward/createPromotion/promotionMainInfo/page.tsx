import { useEffect, useState } from 'react';
import { Calendar } from 'primereact/calendar';
import { useFormContext } from 'react-hook-form';

import FormField from '@/components/HookForms/FormFields/FormField';
import { RichTextEditor } from '@/components/HookForms/FormFields/RichTextEditor';
import { SelectFormGroup } from '@/components/HookForms/FormFields/SelectFormGroup';
import { InputTextFormGroup } from '@/components/HookForms/FormFields/InputTextFormGroup';
import { UploadCardFormGroup } from '@/components/HookForms/FormFields/UploadCardFormGroup';
import DynamicMultiSelectForm from '@/components/HookForms/FormFields/DynamicMultiSelectForm';
import { HashtagMultiselectFormGroup } from '@/components/HookForms/FormFields/HashtagMultiselectFormGroup';
import LanguageRemoveConfirmModal from '@/components/Modal/PromotionAndRewardModal/LanguageRemoveModal';
import { PromotionFormValues } from '@/types/promotionManagementTypes';
import { getActiveCategories } from '@/data/api/PromotionAndReward/createPromotion';
import { Trash2 } from 'lucide-react';

const languageOptions = [
    { label: 'English', subLabel: 'US', value: 'en' },
    { label: 'Thai', subLabel: 'ไทย', value: 'th' },
    { label: 'Chinese (Simplified)', subLabel: '中简', value: 'zh' },
];

const promotionTypes = [
    { label: 'Deposit Bonus', value: 'DEPOSIT_BONUS' },
    { label: 'Free Spin', value: 'FREE_SPINS' },
    { label: 'Cashback', value: 'CASH_BACK' },
    { label: 'Reward Points', value: 'REWARD_POINTS' },
];

const bannerPositionOptions = [
    { label: 'TOP', value: 'TOP' },
    { label: 'MIDDLE', value: 'MIDDLE' },
    { label: 'BOTTOM', value: 'BOTTOM' },
    { label: 'POPUP', value: 'POPUP' },
    { label: 'SIDEBAR', value: 'SIDEBAR' },
];

type Option = {
    value: string;
    label: string;
    subLabel?: string;
};

const PromotionMainInfo = () => {
    const { watch, setValue } = useFormContext<PromotionFormValues>();
    const languages = watch('languages');
    const selectedLanguage = watch('selectedLanguage');
    const bonusData = watch('bonusData');

    const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
    const [languageToRemove, setLanguageToRemove] = useState<string | null>(null);
    const [categoryOptions, setCategoryOptions] = useState<{ label: string; value: string }[]>([]);
    const [isCategoriesLoading, setIsCategoriesLoading] = useState<boolean>(true);

    const selected = languages || [];

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                setIsCategoriesLoading(true);
                const response = await getActiveCategories();
                const formattedCategories = response.categories.map((category) => ({
                    label: category.category_name,
                    value: category.category_value,
                }));
                setCategoryOptions(formattedCategories);
            } catch (error) {
                console.error('Failed to fetch categories:', error);
                setCategoryOptions([]);
            } finally {
                setIsCategoriesLoading(false);
            }
        };

        fetchCategories();
    }, []);

    const confirmRemoveLanguage = () => {
        if (!languageToRemove) return;

        setValue(
            'languages',
            selected.filter((v) => v !== languageToRemove),
            { shouldDirty: true, shouldValidate: true },
        );

        setLanguageToRemove(null);
        setIsModalOpen(false);
    };

    const discardRemoveLanguage = () => {
        setLanguageToRemove(null);
        setIsModalOpen(false);
    };

    const languageChipRenderer = (option: Option) => {
        return (
            <div className="flex items-center gap-2">
                {option.subLabel && <span className="text-xs">{option.subLabel}</span>}
                <span className="font-medium">{option.label}</span>
            </div>
        );
    };

    useEffect(() => {
        const updatedBonusData = { ...bonusData };
        for (const lang in updatedBonusData) {
            if (!languages.includes(lang)) {
                delete updatedBonusData[lang];
            }
        }

        for (const lang of languages) {
            if (!updatedBonusData[lang]) {
                updatedBonusData[lang] = {
                    promotionName: '',
                    shortDesc: '',
                    fullDesc: '',
                    thumbnail: null,
                    banner: null,
                    terms: '',
                };
            }
        }

        if (JSON.stringify(updatedBonusData) !== JSON.stringify(bonusData)) {
            setValue('bonusData', updatedBonusData, { shouldDirty: true });
        }

        if (selectedLanguage && !languages.includes(selectedLanguage)) {
            const lastLang = languages[languages.length - 1] || '';
            setValue('selectedLanguage', lastLang, { shouldDirty: true });
        }
    }, [languages, selectedLanguage, bonusData, setValue]);

    return (
        <div className="flex flex-col gap-5">
            <h2 className="text-xl font-semibold text-gray-900">Promotion Configuration</h2>

            <div className="flex gap-8">
                <div className="flex-1">
                    <InputTextFormGroup
                        name="name"
                        label="Name"
                        placeholder="Enter name"
                        required
                    />
                </div>

                <div className="flex-1">
                    <InputTextFormGroup
                        name="promotionCode"
                        label="Promotion Code"
                        placeholder="Enter promotion code"
                        required
                    />
                </div>

                <div className="flex-1">
                    <SelectFormGroup
                        name="promotionType"
                        label="Promotion Type"
                        options={promotionTypes}
                        placeholder="Select promotion type"
                        required
                    />
                </div>
            </div>

            <div className="flex-1">
                <InputTextFormGroup
                    name="description"
                    label="Description"
                    placeholder="Enter description"
                    required
                />
            </div>

            <div className="flex gap-8">
                <div className="flex-1">
                    <SelectFormGroup
                        name="bannerPosition"
                        label="Banner Position"
                        placeholder="Select Banner position"
                        required
                        options={bannerPositionOptions}
                    />
                </div>

                <div className="flex-1">
                    <FormField label="Schedule Start and End Date" name="dateRange" required>
                        <Calendar
                            value={watch('dateRange')}
                            onChange={(e) =>
                                setValue('dateRange', e.value as Date[] | null, {
                                    shouldDirty: true,
                                    shouldValidate: true,
                                })
                            }
                            selectionMode="range"
                            showTime
                            variant="filled"
                            hourFormat="12"
                            placeholder="Select start and end date"
                            panelClassName="form-field-calendar w-64 bg-white rounded-md border-1 border-[#e0e0e0] bg-[#fafafa] px-3 py-2 text-sm focus:border-black focus:ring-0"
                            inputClassName="h-10 placeholder:text-sm px-3 py-2 border-[#e0e0e0] bg-[#fafafa] rounded-md border-1 text-sm text-gray-800"
                        />
                    </FormField>
                </div>

                <div className="flex-1">
                    <HashtagMultiselectFormGroup
                        name="categories"
                        label="Categories"
                        options={categoryOptions}
                        placeholder={
                            isCategoriesLoading ? 'Loading categories...' : 'Select categories'
                        }
                        required
                    />
                </div>
            </div>

            <h2 className="text-lg font-semibold text-gray-900">Detail Information</h2>

            <div className="flex items-end">
                <div className="flex-1">
                    <DynamicMultiSelectForm
                        name="languages"
                        options={languageOptions}
                        title="Languages"
                        required
                        selectable
                        selectedChipStyles="bg-blue-600/10 text-blue-600 border-blue-200"
                        onSelect={(value: string) =>
                            setValue('selectedLanguage', value, { shouldDirty: true })
                        }
                        selected={selectedLanguage}
                        chipColor="bg-gray-100"
                        renderChip={languageChipRenderer}
                        showRemoveButton={false}
                        disableLastUncheck={true}
                    />
                </div>

                {selectedLanguage && languages.length > 1 && (
                    <div className="flex justify-end">
                        <button
                            type="button"
                            onClick={() => {
                                setLanguageToRemove(selectedLanguage);
                                setIsModalOpen(true);
                            }}
                            className="flex h-fit cursor-pointer items-center gap-2 rounded-md bg-[#EC6D62] px-4 py-2.5 text-sm text-white transition-colors duration-200 hover:bg-[#EC6D62]/80"
                        >
                            <Trash2 size={15} />
                            <p>Delete This Language</p>
                        </button>
                    </div>
                )}
            </div>

            <div className="max-w-72">
                <InputTextFormGroup
                    key={`promotionName-${selectedLanguage}`}
                    name={`bonusData.${selectedLanguage}.promotionName`}
                    label="Promotion Name"
                    placeholder="Enter promotion name"
                    required
                />
            </div>

            <div className="flex flex-col gap-8 2xl:flex-row">
                <div className="flex-1">
                    <RichTextEditor
                        key={`shortDesc-${selectedLanguage}`}
                        name={`bonusData.${selectedLanguage}.shortDesc`}
                        label="Short Description"
                        placeholder="Short description..."
                        required
                    />
                </div>
                <div className="flex-1">
                    <RichTextEditor
                        key={`fullDesc-${selectedLanguage}`}
                        name={`bonusData.${selectedLanguage}.fullDesc`}
                        label="Full Description"
                        placeholder="Full description..."
                        required
                    />
                </div>
            </div>

            <div className="flex gap-14">
                <UploadCardFormGroup
                    key={`thumbnail-${selectedLanguage}`}
                    name={`bonusData.${selectedLanguage}.thumbnail`}
                    label="Thumbnail"
                    placeholder="Upload Thumbnail"
                    required
                />
                <UploadCardFormGroup
                    key={`banner-${selectedLanguage}`}
                    name={`bonusData.${selectedLanguage}.banner`}
                    label="Banner"
                    placeholder="Upload Banner"
                    required
                />
            </div>

            <div className="flex-1">
                <RichTextEditor
                    key={`terms-${selectedLanguage}`}
                    name={`bonusData.${selectedLanguage}.terms`}
                    label="Terms & Conditions"
                    placeholder="Terms & Conditions..."
                    required
                />
            </div>

            <LanguageRemoveConfirmModal
                isOpen={isModalOpen}
                onOpenChange={setIsModalOpen}
                onConfirm={confirmRemoveLanguage}
                onDiscard={discardRemoveLanguage}
            />
        </div>
    );
};

export default PromotionMainInfo;
