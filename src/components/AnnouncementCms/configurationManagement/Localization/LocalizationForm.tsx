import { useState } from 'react';
import LocaleCard from './LocaleCard';
import { LocalizationItem } from '@/types/localizationManagementTypes';

const mockLocalizationData: LocalizationItem[] = [
    {
        id: '1',
        tenant_id: 'tenant-001',
        displayName: 'English',
        officialName: 'English',
        nativeName: 'English',
        textDirection: 'ltr',
        fileKey: 'en',
        code: 'en',
        status: 'active',
        flagImage: '/flags/us.png',
        flagUrl: 'https://example.com/flags/us.png',
        defaultLanguageLabel: 'English (US)',
    },
    {
        id: '2',
        tenant_id: 'tenant-001',
        displayName: 'Spanish',
        officialName: 'Español',
        nativeName: 'Español',
        textDirection: 'ltr',
        fileKey: 'es',
        code: 'es',
        status: 'active',
        flagImage: '/flags/es.png',
        flagUrl: 'https://example.com/flags/es.png',
        defaultLanguageLabel: 'Español (ES)',
    },
    {
        id: '3',
        tenant_id: 'tenant-001',
        displayName: 'French',
        officialName: 'Français',
        nativeName: 'Français',
        textDirection: 'rtl',
        fileKey: 'fr',
        code: 'fr',
        status: 'active',
        flagImage: '/flags/fr.png',
        flagUrl: 'https://example.com/flags/fr.png',
        defaultLanguageLabel: 'Français (FR)',
    },
    {
        id: '4',
        tenant_id: 'tenant-001',
        displayName: 'German',
        officialName: 'Deutsch',
        nativeName: 'Deutsch',
        textDirection: 'ltr',
        fileKey: 'de',
        code: 'de',
        status: 'active',
        flagImage: '/flags/de.png',
        flagUrl: 'https://example.com/flags/de.png',
        defaultLanguageLabel: 'Deutsch (DE)',
    },
];

export default function LocalizationForm() {
    const [expandedLang, setExpandedLang] = useState(-1);

    const handleEdit = async () => {
        // Handle edit submission logic here
    };

    return (
        <div className="w-full">
            <div className="flex items-center justify-between">
                <h1 className="text-xl text-[#212121]">Available Languages</h1>
            </div>

            {mockLocalizationData.map((locale, index) => (
                <LocaleCard
                    key={locale.id}
                    data={locale}
                    isExpanded={expandedLang === index}
                    onExpand={() => setExpandedLang(expandedLang === index ? -1 : index)}
                    handleSubmit={handleEdit}
                />
            ))}
        </div>
    );
}
