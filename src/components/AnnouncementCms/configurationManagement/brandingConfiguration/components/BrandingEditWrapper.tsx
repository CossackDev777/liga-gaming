import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { useAuth } from '@/components/Providers/AuthProvider';
import { getBrandingConfiguration } from '@/services/configurationService/brandingService';
import BrandingEditForm from '../BrandingConfigurationEdit';
import { BrandingFormInputs, BackgroundType } from '@/types/brandingTypes';

type ApiFunctionalBackground = {
    id: string | number;
    elementKey: string;
    labelText: string;
    isActive: boolean | number;
    desktopImageUrl?: string | null;
    mobileImageUrl?: string | null;
};

interface BrandingEditWrapperProps {
    onCancel: () => void;
    onSaveSuccess: () => void;
}

export default function BrandingEditWrapper({ onCancel, onSaveSuccess }: BrandingEditWrapperProps) {
    const { tenantId } = useAuth();
    const [initialData, setInitialData] = useState<BrandingFormInputs | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!tenantId) return;

        (async () => {
            try {
                const res = await getBrandingConfiguration(tenantId);
                const apiFunctionalBackgrounds = res.functionalBackgrounds as
                    | ApiFunctionalBackground[]
                    | undefined;

                setInitialData({
                    themeSelection: res.theme?.themeName ?? 'A',
                    primaryColor: res.theme?.primaryColor ?? '#A162F7',
                    secondaryColor: res.theme?.secondaryColor ?? '#A162F7',
                    backgroundColor: res.theme?.backgroundColor ?? '#A162F7',
                    accentColor: res.theme?.accentColor ?? '#A162F7',
                    textColor: res.theme?.textColor ?? '#A162F7',

                    lightThemeLogo: res.logos?.lightThemeLogo ?? null,
                    darkThemeLogo: res.logos?.darkThemeLogo ?? null,
                    mobileLogo: res.logos?.mobileLogo ?? null,
                    textLogo: res.logos?.textLogo ?? null,

                    faviconIcon: res.favicons?.faviconIcon ?? null,
                    faviconSvg: res.favicons?.faviconSvg ?? null,
                    faviconPng: res.favicons?.faviconPng ?? null,

                    functionalBackgrounds:
                        apiFunctionalBackgrounds?.map((bg) => ({
                            id: String(bg.id),
                            elementKey: bg.elementKey,
                            labelText: bg.labelText,
                            isActive: Boolean(bg.isActive),
                            desktopImageUrl: bg.desktopImageUrl ?? null,
                            mobileImageUrl: bg.mobileImageUrl ?? null,
                            type: BackgroundType.DESKTOP,
                        })) ?? [],
                });
            } catch {
                toast.error('Failed to load branding configuration');
            } finally {
                setLoading(false);
            }
        })();
    }, [tenantId]);

    if (loading) return <div className="p-4 text-gray-500">Loading...</div>;
    if (!initialData) return <p>Failed to load</p>;

    return (
        <BrandingEditForm
            initialData={initialData}
            onCancel={onCancel}
            onSaveSuccess={onSaveSuccess}
        />
    );
}
