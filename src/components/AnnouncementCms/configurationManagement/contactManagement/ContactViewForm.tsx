'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { getContactConfiguration } from '@/services/configurationService/contactService';
import { getTenantLanguages } from '@/services/tenantLanguagesService';
import {
    ContactConfigurationResponse,
    SocialMediaContactItem,
} from '@/types/contactManagementType';
import { ImageIcon } from 'lucide-react';

interface ContactViewFormProps {
    onEdit: (configurationId: string) => void;
}

type LanguageOption = {
    label: string;
    value: string;
    subLabel?: string;
    flag?: string;
    isDefault?: boolean;
};

export default function ContactViewForm({ onEdit }: ContactViewFormProps) {
    const [selectedLanguageCode, setSelectedLanguageCode] = useState<string>('');
    const [languages, setLanguages] = useState<LanguageOption[]>([]);
    const [data, setData] = useState<ContactConfigurationResponse | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const tenantId = 'd1b9b3e0-8b6f-4a3c-8b8a-0b7b6a1e3b5e';

        async function fetchData() {
            try {
                const contactRes = await getContactConfiguration(tenantId);
                setData(contactRes);

                const langRes = await getTenantLanguages(tenantId, true);
                const langOptions = langRes.languages.map((lang) => ({
                    label: lang.language_name,
                    value: lang.language_code,
                    flag: lang.flag_emoji,
                    isDefault: lang.is_default,
                }));

                setLanguages(langOptions);

                const defaultLang =
                    langOptions.find(
                        (l) =>
                            l.isDefault &&
                            contactRes.contacts.some(
                                (c: { language: string }) => c.language === l.value,
                            ),
                    ) ||
                    contactRes.contacts[0] ||
                    langOptions[0];

                setSelectedLanguageCode(
                    defaultLang?.value || contactRes.contacts[0]?.language || '',
                );
            } catch (err) {
                console.error('Failed to load data:', err);
            } finally {
                setIsLoading(false);
            }
        }

        fetchData();
    }, []);

    if (isLoading) {
        return (
            <div className="p-8 text-center">
                <div className="mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
                <p className="mt-2 text-gray-600">Loading...</p>
            </div>
        );
    }
    if (!data) return <div className="p-4 text-red-500">Failed to load data</div>;

    const activeContact =
        data.contacts.find((c) => c.language === selectedLanguageCode) || data.contacts[0];
    const getSocialMediaIcon = (item: SocialMediaContactItem) => {
        if (item.iconFile) return URL.createObjectURL(item.iconFile);
        if (item.iconUrl)
            return item.iconUrl.startsWith('http')
                ? item.iconUrl
                : `/SocialMedia/${item.iconUrl.toLowerCase()}.png`;
        return '/SocialMedia/default.png';
    };

    return (
        <div className="w-full">
            <div className="flex items-center justify-between">
                <h1 className="text-xl text-[#212121]">Configuration Management</h1>

                <button onClick={() => onEdit(data.id)}>
                    <Image src="/editBtn.png" alt="Edit" width={32} height={32} />
                </button>
            </div>

            <div className="mt-4">
                {/* Email */}
                <label className="mt-4 block text-sm font-medium text-gray-700">Email</label>
                <div className="mt-3 text-gray-700">{data.emailAddress}</div>
                <hr className="my-8 text-gray-200" />

                <label className="mb-2 block text-sm font-medium text-gray-700">Language</label>
                <div className="flex flex-wrap gap-2">
                    {data.contacts
                        .map((contact: { language: string }) =>
                            languages.find((l) => l.value === contact.language),
                        )
                        .filter((lang): lang is LanguageOption => Boolean(lang))
                        .map((lang) => {
                            const isActive = selectedLanguageCode === lang.value;

                            return (
                                <button
                                    key={lang.value}
                                    onClick={() => setSelectedLanguageCode(lang.value)}
                                    className={cn(
                                        'flex items-center gap-1 rounded-md border px-3 py-1.5 text-sm',
                                        isActive
                                            ? 'bg-primary/15 text-primary border-primary'
                                            : 'border-gray-300 bg-gray-100 text-gray-500',
                                    )}
                                >
                                    {lang.flag && <span className="text-sm">{lang.flag}</span>}
                                    {lang.subLabel && (
                                        <span className="text-[10px]">{lang.subLabel}</span>
                                    )}
                                    <span className="font-medium">{lang.label}</span>
                                </button>
                            );
                        })}
                </div>

                {/* Contact Details */}
                <div className="mt-8 grid grid-cols-3 gap-y-8">
                    <div>
                        <label className="block text-sm font-medium text-gray-900">Name</label>
                        <div className="mt-2 text-sm text-gray-700">
                            {activeContact?.buttonName}
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-900">Type</label>
                        <div className="mt-2 text-sm text-gray-700">{activeContact?.type}</div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-900">URL</label>
                        <div className="mt-2 text-sm text-gray-700">{activeContact?.url}</div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-900">API Key</label>
                        <div className="mt-2 text-sm text-gray-700">
                            {activeContact?.apiKey || '—'}
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-900">Position</label>
                        <div className="mt-2 text-sm text-gray-700">{activeContact?.position}</div>
                    </div>
                </div>
                <div className="mt-4 flex flex-col">
                    {/* Thumbnail (view-only) */}
                    <label className="mt-4 block text-sm font-medium text-gray-700">
                        Thumbnail
                    </label>
                    <div className="relative mt-3 flex h-[150px] w-[200px] flex-col items-center justify-center gap-2 overflow-hidden rounded-md border-2 border-gray-300 bg-gray-100">
                        {activeContact?.thumbNailUrl ? (
                            <Image
                                src={activeContact.thumbNailUrl}
                                alt="Thumbnail"
                                fill
                                className="object-contain"
                            />
                        ) : (
                            <>
                                <ImageIcon className="h-6 w-6 text-gray-400" />
                                <div className="text-center text-[11px] leading-tight text-gray-500">
                                    No thumbnail available
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>

            <hr className="my-8 text-gray-200" />

            {/* Social Media Section */}
            <h2 className="mt-10 text-lg font-medium text-gray-900">Social Media</h2>
            <div className="mt-6 grid grid-cols-2 gap-4">
                {data.socialMediaContacts.map((item) => (
                    <div
                        key={item.social_media_contact_id}
                        className="flex items-center gap-3 rounded-xl border border-gray-200 p-4"
                    >
                        <div className="relative h-12 w-12 overflow-hidden rounded-md bg-gray-100">
                            <Image
                                src={getSocialMediaIcon(item)}
                                alt={item.iconUrl || 'Social media icon'}
                                fill
                                className="object-cover"
                            />
                        </div>
                        <div>
                            <div className="text-sm text-gray-500">{item.profileUrl}</div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
