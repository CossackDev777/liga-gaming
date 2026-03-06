'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { Edit, ImageIcon } from 'lucide-react';
import {
    BackgroundType,
    BrandingFormInputs,
    ColorConfig,
    FunctionalBackgroundItem,
    colorFields,
} from '@/types/brandingTypes';
import { getBrandingConfiguration } from '@/services/configurationService/brandingService';
import { useAuth } from '@/components/Providers/AuthProvider';
import FunctionalBackgroundGrid from './components/FunctionalBackgroundGrid';

interface FunctionalBackgroundUI {
    id: string;
    name: string;
    elementKey: string;
    image: string;
    active: boolean;
    type: BackgroundType;
}

export default function BrandingConfigurationView({ onEdit }: { onEdit: () => void }) {
    const { tenantId } = useAuth();

    const [data, setData] = useState<BrandingFormInputs | null>(null);
    const [functionalBackgrounds, setFunctionalBackgrounds] = useState<FunctionalBackgroundUI[]>(
        [],
    );

    useEffect(() => {
        if (!tenantId) return;

        const fetchBranding = async () => {
            try {
                const res = await getBrandingConfiguration(tenantId);

                const mappedFunctionalBackgrounds =
                    res.functionalBackgrounds?.flatMap((bg: FunctionalBackgroundItem) => [
                        {
                            id: String(bg.id),
                            elementKey: bg.elementKey,
                            labelText: bg.labelText,
                            isActive: Boolean(bg.isActive),
                            desktopImageUrl: bg.desktopImageUrl ?? null,
                            mobileImageUrl: null,
                            type: BackgroundType.DESKTOP,
                        },
                        {
                            id: String(bg.id),
                            elementKey: bg.elementKey,
                            labelText: bg.labelText,
                            isActive: Boolean(bg.isActive),
                            desktopImageUrl: null,
                            mobileImageUrl: bg.mobileImageUrl ?? null,
                            type: BackgroundType.MOBILE,
                        },
                    ]) ?? [];

                setData({
                    themeSelection: res.theme?.themeName || 'A',
                    primaryColor: res.theme?.primaryColor || '#A162F7',
                    secondaryColor: res.theme?.secondaryColor || '#A162F7',
                    backgroundColor: res.theme?.backgroundColor || '#A162F7',
                    accentColor: res.theme?.accentColor || '#A162F7',
                    textColor: res.theme?.textColor || '#A162F7',

                    lightThemeLogo: res.logos?.lightThemeLogo ?? null,
                    darkThemeLogo: res.logos?.darkThemeLogo ?? null,
                    mobileLogo: res.logos?.mobileLogo ?? null,
                    textLogo: res.logos?.textLogo ?? null,

                    faviconIcon: res.favicons?.faviconIcon ?? null,
                    faviconSvg: res.favicons?.faviconSvg ?? null,
                    faviconPng: res.favicons?.faviconPng ?? null,

                    functionalBackgrounds: mappedFunctionalBackgrounds,
                });

                setFunctionalBackgrounds(
                    mappedFunctionalBackgrounds.map(
                        (bg: FunctionalBackgroundItem & { type: BackgroundType }) => ({
                            id: bg.id ?? `${bg.elementKey}-${bg.type}`,
                            name: bg.labelText,
                            elementKey: bg.elementKey,
                            image:
                                bg.type === BackgroundType.DESKTOP
                                    ? bg.desktopImageUrl || '/placeholder.png'
                                    : bg.mobileImageUrl || '/placeholder.png',
                            type: bg.type,
                            active: bg.isActive,
                        }),
                    ),
                );
            } catch (err) {
                console.error('Failed to fetch branding configuration', err);
            }
        };

        fetchBranding();
    }, [tenantId]);

    const hasImage = (value: string | File | null | undefined) => {
        if (!value) return false;
        if (typeof value === 'string') return value.trim() !== '';
        return true;
    };
    const renderFilePreview = (file: File | string | null | undefined): string => {
        if (!file) return '/placeholder.png';
        if (file instanceof File) return URL.createObjectURL(file);
        return file;
    };

    if (!data)
        return (
            <p className="items-center justify-center text-gray-500">
                Loading branding configuration...
            </p>
        );

    return (
        <div className="mb-24">
            {/* Header */}
            <div className="mb-10 flex items-start justify-between">
                <h1 className="text-2xl font-bold text-gray-900">Branding Configuration</h1>
                <Button onClick={onEdit}>
                    <Edit className="h-5 w-5 text-white" />
                </Button>
            </div>

            {/* Colors */}
            <section>
                <div className="grid w-full grid-cols-3 gap-6 md:grid-cols-4 lg:grid-cols-5">
                    {colorFields.map((field: ColorConfig) => {
                        const colorValue = data[
                            (field.id + 'Color') as keyof BrandingFormInputs
                        ] as string;

                        return (
                            <div key={field.id} className="flex flex-col items-start">
                                <label className="mb-1 text-sm font-medium">{field.label}</label>
                                <div className="h-[100px] w-[100px] overflow-hidden rounded-md">
                                    <div
                                        className="h-full w-full"
                                        style={{ backgroundColor: colorValue }}
                                    />
                                </div>
                                <p className="mt-2 text-xs text-gray-500">{colorValue}</p>
                            </div>
                        );
                    })}
                </div>
            </section>

            <hr className="my-8 border-gray-200" />

            {/* Logo */}
            <section>
                <h2 className="mb-6 text-xl font-semibold text-gray-800">Logo</h2>
                <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
                    {(['lightThemeLogo', 'darkThemeLogo', 'mobileLogo', 'textLogo'] as const).map(
                        (key) => {
                            const preview = data[key];

                            return (
                                <div key={key} className="flex flex-col">
                                    <div className="mb-3 flex items-center gap-2">
                                        <p className="text-sm text-gray-700">{key}</p>
                                        <p className="text-xs text-gray-400">
                                            (size: 500px x 500px)
                                        </p>
                                    </div>

                                    <div className="relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-lg bg-gray-100">
                                        {hasImage(preview) ? (
                                            <Image
                                                src={renderFilePreview(preview)}
                                                alt="logo"
                                                fill
                                                style={{ objectFit: 'cover' }}
                                            />
                                        ) : (
                                            <ImageIcon className="h-8 w-8 text-gray-400" />
                                        )}
                                    </div>
                                </div>
                            );
                        },
                    )}
                </div>
            </section>

            <hr className="my-8 border-gray-200" />

            {/* Favicon */}
            <section>
                <h2 className="mb-6 text-xl font-semibold text-gray-800">Favicon</h2>
                <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
                    {(['faviconIcon', 'faviconSvg', 'faviconPng'] as const).map((key) => {
                        const preview = data[key];

                        return (
                            <div key={key} className="flex flex-col">
                                <div className="mb-3 flex items-center gap-2">
                                    <p className="text-sm text-gray-700">{key}</p>
                                    <p className="text-xs text-gray-400">
                                        (max size: 500px x 500px)
                                    </p>
                                </div>

                                <div className="relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-lg bg-gray-100">
                                    {hasImage(preview) ? (
                                        <Image
                                            src={renderFilePreview(preview)}
                                            alt="favicon"
                                            fill
                                            style={{ objectFit: 'cover' }}
                                        />
                                    ) : (
                                        <ImageIcon className="h-8 w-8 text-gray-400" />
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>

            <hr className="my-8 border-gray-200" />

            <FunctionalBackgroundGrid
                functionalBackgrounds={functionalBackgrounds}
                readOnly={true}
            />
        </div>
    );
}
