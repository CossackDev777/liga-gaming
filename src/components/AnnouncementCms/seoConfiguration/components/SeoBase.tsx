'use client';

import { useState } from 'react';
import { useFormContext } from 'react-hook-form';
import { Plus } from 'lucide-react';
import { Checkbox } from 'primereact/checkbox';

import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { ToggleSwitch } from '@/components/ToggleSwitch';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import HashtagInput from '@/components/AnnouncementCms/seoConfiguration/components/HashtagInput';
import RobotFileUpload from '@/components/AnnouncementCms/seoConfiguration/components/RobotFileUpload';

interface SeoBaseProps {
    isEditMode: boolean;
}

const languageOptions = [
    { value: 'en', label: 'English' },
    { value: 'zh', label: 'Chinese' },
    { value: 'es', label: 'Spanish' },
    { value: 'fr', label: 'French' },
];

export default function SeoBase({ isEditMode }: SeoBaseProps) {
    const { watch, setValue } = useFormContext();
    const [activeLanguage, setActiveLanguage] = useState('en');

    const canonicalAmpBase = watch('canonicalAmpBase') || 'https://example.com';
    const ampEnabled = watch('ampEnabled') || false;
    const languages = watch('languages') || ['en'];
    const languageContent = watch('languageContent') || {};

    const currentContent = languageContent[activeLanguage] || {
        titleTemplate: '',
        titleSeparator: '',
        description: '',
        keywords: [],
        author: '',
    };

    const handleLanguageChange = (lang: string) => {
        setActiveLanguage(lang);
    };

    const updateLanguageContent = (field: string, value: string | string[]) => {
        setValue(`languageContent.${activeLanguage}.${field}`, value);
    };

    const toggleLanguage = (lang: string) => {
        const isAdded = languages.includes(lang);

        if (isAdded) {
            const updated = languages.filter((l: string) => l !== lang);
            setValue('languages', updated);
            if (activeLanguage === lang && updated.length > 0) {
                setActiveLanguage(updated[0]);
            }
        } else {
            setValue('languages', [...languages, lang]);
            setValue(`languageContent.${lang}`, {
                titleTemplate: '',
                titleSeparator: '',
                description: '',
                keywords: [],
                author: '',
            });
            setActiveLanguage(lang);
        }
    };

    return (
        <div className="space-y-6">
            <div className="space-y-4">
                <h3 className="text-base font-medium text-gray-800">Base Configuration</h3>

                <RobotFileUpload isEditMode={isEditMode} />

                <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-2">
                        <Label className="font-medium text-[#757575]">AMP Enabled</Label>
                        {isEditMode ? (
                            <div className="flex items-center gap-3">
                                <ToggleSwitch
                                    enabled={ampEnabled}
                                    onChange={(val) => setValue('ampEnabled', val)}
                                />
                                <span
                                    className={`text-sm font-medium ${ampEnabled ? 'text-green-600' : 'text-gray-500'}`}
                                >
                                    {ampEnabled ? 'Enabled' : 'Disabled'}
                                </span>
                            </div>
                        ) : (
                            <div className="flex items-center gap-2">
                                <div
                                    className={`h-2.5 w-2.5 rounded-full ${ampEnabled ? 'bg-green-500' : 'bg-red-500'}`}
                                />
                                <span className="text-sm text-gray-900">
                                    {ampEnabled ? 'Yes' : 'No'}
                                </span>
                            </div>
                        )}
                    </div>

                    <div className="flex flex-col gap-2">
                        <Label className="font-medium text-[#757575]">
                            {ampEnabled ? 'AMP Base' : 'Canonical Base'}
                        </Label>
                        {isEditMode ? (
                            <Input
                                type="text"
                                value={canonicalAmpBase}
                                onChange={(e) => setValue('canonicalAmpBase', e.target.value)}
                                className="border-[#e0e0e0] bg-[#fafafa] text-[#212121] focus:ring-2 focus:ring-[#2463eb]"
                            />
                        ) : (
                            <span className="text-sm text-gray-900">{canonicalAmpBase}</span>
                        )}
                    </div>
                </div>
            </div>

            <div className="space-y-4">
                <h3 className="text-base font-medium text-gray-800">Language Configuration</h3>
                <div className="flex gap-2">
                    {languages.map((lang: string) => {
                        const langOption = languageOptions.find((opt) => opt.value === lang);
                        return (
                            <button
                                key={lang}
                                type="button"
                                onClick={() => handleLanguageChange(lang)}
                                className={`rounded px-4 py-2 text-sm font-medium transition-colors ${
                                    activeLanguage === lang
                                        ? 'bg-blue-500 text-white'
                                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                }`}
                            >
                                {langOption?.label || lang}
                            </button>
                        );
                    })}
                    {isEditMode && (
                        <Popover>
                            <PopoverTrigger asChild>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    className="flex h-auto items-center gap-2 rounded border-gray-300 bg-blue-500 px-4 py-2 text-sm font-medium text-gray-600 transition-colors hover:bg-blue-400"
                                >
                                    <Plus className="h-4 w-4 text-white" />
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent
                                align="start"
                                className="w-72 border-gray-200 bg-white p-3"
                            >
                                <div className="space-y-2">
                                    {languageOptions.map((option) => {
                                        const isChecked = languages.includes(option.value);

                                        return (
                                            <div
                                                key={option.value}
                                                className="flex cursor-pointer items-center gap-2 rounded p-2 hover:bg-neutral-50"
                                                onClick={() => toggleLanguage(option.value)}
                                            >
                                                <Checkbox
                                                    inputId={option.value}
                                                    checked={isChecked}
                                                    onChange={() => toggleLanguage(option.value)}
                                                />
                                                <label
                                                    htmlFor={option.value}
                                                    className="flex flex-1 cursor-pointer items-center gap-2 text-sm"
                                                >
                                                    <span>{option.label}</span>
                                                </label>
                                            </div>
                                        );
                                    })}
                                </div>
                            </PopoverContent>
                        </Popover>
                    )}
                </div>
            </div>

            <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-2">
                        <Label className="font-medium text-[#757575]">Title Template</Label>
                        {isEditMode ? (
                            <Input
                                type="text"
                                value={currentContent.titleTemplate}
                                onChange={(e) =>
                                    updateLanguageContent('titleTemplate', e.target.value)
                                }
                                placeholder="Enter title template"
                                className="border-[#e0e0e0] bg-[#fafafa] text-[#212121] focus:ring-2 focus:ring-[#2463eb]"
                            />
                        ) : (
                            <span className="text-sm text-gray-900">
                                {currentContent.titleTemplate || '-'}
                            </span>
                        )}
                    </div>

                    <div className="flex flex-col gap-2">
                        <Label className="font-medium text-[#757575]">Title Separator</Label>
                        {isEditMode ? (
                            <Input
                                type="text"
                                value={currentContent.titleSeparator}
                                onChange={(e) =>
                                    updateLanguageContent('titleSeparator', e.target.value)
                                }
                                placeholder="Enter title separator"
                                className="border-[#e0e0e0] bg-[#fafafa] text-[#212121] focus:ring-2 focus:ring-[#2463eb]"
                            />
                        ) : (
                            <span className="text-sm text-gray-900">
                                {currentContent.titleSeparator || '-'}
                            </span>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-2">
                        <Label className="font-medium text-[#757575]">Description</Label>
                        {isEditMode ? (
                            <Textarea
                                value={currentContent.description}
                                onChange={(e) =>
                                    updateLanguageContent('description', e.target.value)
                                }
                                placeholder="Enter description"
                                className="border-[#e0e0e0] bg-[#fafafa] text-[#212121] focus:ring-2 focus:ring-[#2463eb]"
                                rows={3}
                            />
                        ) : (
                            <span className="text-sm text-gray-900">
                                {currentContent.description || '-'}
                            </span>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-2">
                        <Label className="font-medium text-[#757575]">Keywords</Label>
                        <HashtagInput
                            value={currentContent.keywords}
                            onChange={(tags) => updateLanguageContent('keywords', tags)}
                            disabled={!isEditMode}
                            placeholder="Enter keywords and press Enter"
                        />
                    </div>

                    <div className="flex flex-col gap-2">
                        <Label className="font-medium text-[#757575]">Author</Label>
                        {isEditMode ? (
                            <Input
                                type="text"
                                value={currentContent.author}
                                onChange={(e) => updateLanguageContent('author', e.target.value)}
                                placeholder="Enter author"
                                className="border-[#e0e0e0] bg-[#fafafa] text-[#212121] focus:ring-2 focus:ring-[#2463eb]"
                            />
                        ) : (
                            <span className="text-sm text-gray-900">
                                {currentContent.author || '-'}
                            </span>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
