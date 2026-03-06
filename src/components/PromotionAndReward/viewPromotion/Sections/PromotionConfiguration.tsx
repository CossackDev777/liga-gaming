import Image from 'next/image';
import { FaCalendarDays } from 'react-icons/fa6';
import { useState } from 'react';
import LanguageSelector from '../LanguageSelector';
import { capitalizeFirst, formatDateTime } from '@/utils/textFormattingUtil';
import { GetPromotionDetailResponse } from '@/types/promotionManagementTypes';

const languageOptions = [
    { label: 'English', subLabel: 'US', value: 'en' },
    { label: 'Thai', subLabel: 'ไทย', value: 'th' },
    { label: 'Chinese (Simplified)', subLabel: '中简', value: 'zh' },
];

interface PromotionConfigurationProps {
    promotionData: GetPromotionDetailResponse;
}

const PromotionConfiguration = ({ promotionData }: PromotionConfigurationProps) => {
    const [selectedLanguage, setSelectedLanguage] = useState<string>('en');

    const getPromotionTypeLabel = (type: string): string => {
        const typeMap: Record<string, string> = {
            DEPOSIT_BONUS: 'Deposit Bonus',
            FREE_SPIN: 'Free Spin',
            REWARD_POINT: 'Reward Point',
            CASH_BACK: 'Cash Back',
        };
        return typeMap[type] || type;
    };

    const currentContent = promotionData.contents.find(
        (content) => content.language_code === selectedLanguage,
    );

    const availableLanguages = languageOptions.filter((lang) =>
        promotionData.contents.some((content) => content.language_code === lang.value),
    );

    return (
        <div className="space-y-5">
            <h2 className="text-lg font-semibold">Promotion Configuration</h2>

            <div className="space-y-7">
                {/* Name, Code, Type */}
                <div className="flex gap-3">
                    <div className="flex flex-1 flex-col gap-3">
                        <p className="text-sm font-medium text-gray-600">Name</p>
                        <p className="text-sm text-gray-800">{promotionData.name}</p>
                    </div>

                    <div className="flex flex-1 flex-col gap-3">
                        <p className="text-sm font-medium text-gray-600">Promotion Code</p>
                        <p className="text-sm text-gray-800">{promotionData.code}</p>
                    </div>

                    <div className="flex flex-1 flex-col gap-3">
                        <p className="text-sm font-medium text-gray-600">Promotion Type</p>
                        <p className="text-sm text-gray-800">
                            {getPromotionTypeLabel(promotionData.promotion_type)}
                        </p>
                    </div>
                </div>

                {/* Description */}
                <div className="flex w-full flex-col gap-3">
                    <p className="text-sm font-medium text-gray-600">Description</p>
                    <p className="text-sm text-gray-800">{promotionData.description}</p>
                </div>

                {/* Position, Schedule, Categories */}
                <div className="flex gap-3">
                    <div className="flex flex-1 flex-col gap-3">
                        <p className="text-sm font-medium text-gray-600">Banner Position</p>
                        <p className="text-sm text-gray-800">{promotionData.banner_position}</p>
                    </div>

                    <div className="flex flex-1 flex-col gap-3">
                        <p className="text-sm font-medium text-gray-600">
                            Schedule Start and End Date
                        </p>
                        <div className="flex items-center gap-2.5 text-xs text-gray-800">
                            <FaCalendarDays className="size-4 shrink-0 text-gray-600" />
                            <span className="mt-1">{formatDateTime(promotionData.start_date)}</span>
                            <span className="mt-1">-</span>
                            <span className="mt-1">{formatDateTime(promotionData.end_date)}</span>
                        </div>
                    </div>

                    <div className="flex flex-1 flex-col gap-3">
                        <p className="text-sm font-medium text-gray-600">Categories</p>
                        <div className="flex items-center gap-1">
                            {promotionData.categories.map((category) => (
                                <p
                                    key={category}
                                    className="bg-primary rounded px-2 py-1 text-sm text-white"
                                >
                                    {capitalizeFirst(category)}
                                </p>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Languages Selector */}
                <LanguageSelector
                    options={availableLanguages}
                    selected={selectedLanguage}
                    onSelect={setSelectedLanguage}
                    title="Languages"
                />

                {/* Language based content - Name, Short Desc, Full Desc */}
                <div className="flex gap-3">
                    <div className="flex flex-1 flex-col gap-3">
                        <p className="text-sm font-medium text-gray-600">Promotion Name</p>
                        <p className="text-sm text-gray-800">{currentContent?.name}</p>
                    </div>

                    <div className="flex flex-1 flex-col gap-3">
                        <p className="text-sm font-medium text-gray-600">Short Description</p>
                        <p className="text-sm text-gray-800">{currentContent?.short_description}</p>
                    </div>

                    <div className="flex flex-1 flex-col gap-3">
                        <p className="text-sm font-medium text-gray-600">Full Description</p>
                        <p className="text-sm text-gray-800">{currentContent?.full_description}</p>
                    </div>
                </div>

                {/* Language based - Thumbnail, Banner */}
                <div className="flex items-center gap-8">
                    {currentContent?.thumbnail_image_url && (
                        <div className="flex flex-col gap-3">
                            <p className="text-sm font-medium text-gray-600">Thumbnail</p>
                            <Image
                                src={currentContent.thumbnail_image_url}
                                alt="Promotion Thumbnail"
                                width={300}
                                height={100}
                                className="rounded-md"
                            />
                        </div>
                    )}

                    {currentContent?.banner_image_url && (
                        <div className="flex flex-col gap-3">
                            <p className="text-sm font-medium text-gray-600">Banner</p>
                            <Image
                                src={currentContent.banner_image_url}
                                alt="Promotion Banner"
                                width={300}
                                height={100}
                                className="rounded-md"
                            />
                        </div>
                    )}
                </div>

                {/* Language based - T&C */}
                <div className="flex w-full flex-col gap-3">
                    <p className="text-primary text-sm font-medium">Terms & Conditions</p>
                    <div
                        className="bg-card/30 border-stroke/50 rounded border p-2 text-sm text-gray-800"
                        dangerouslySetInnerHTML={{
                            __html: currentContent?.terms_and_conditions || '',
                        }}
                    />
                </div>
            </div>
        </div>
    );
};

export default PromotionConfiguration;
