import { ANNOUNCEMENT_API_BASE_URL } from '@/lib/config';
import { getTenantId } from '@/utils/authStorage';
import Fetch from '@/lib/api';
import {
    UpdateBrandingPayload,
    FunctionalBackgroundItem,
    BrandingConfigurationResponse,
} from '@/types/brandingTypes';

export const getBrandingConfiguration = async (
    tenantId?: string,
): Promise<BrandingConfigurationResponse> => {
    const finalTenantId = tenantId || getTenantId();
    if (!finalTenantId) throw new Error('Tenant ID is required');

    return Fetch.get<BrandingConfigurationResponse>(
        `${ANNOUNCEMENT_API_BASE_URL}/cms/branding/${finalTenantId}`,
        { cache: 'no-store' },
    );
};

export const updateBrandingConfiguration = async (
    data: UpdateBrandingPayload & {
        removedLogos?: Record<
            keyof Pick<
                UpdateBrandingPayload,
                'lightThemeLogo' | 'darkThemeLogo' | 'mobileLogo' | 'textLogo'
            >,
            boolean
        >;
        removedFavicons?: Record<
            keyof Pick<UpdateBrandingPayload, 'faviconIcon' | 'faviconSvg' | 'faviconPng'>,
            boolean
        >;
    },
    tenantId?: string,
) => {
    const finalTenantId = tenantId || getTenantId();
    if (!finalTenantId) throw new Error('Tenant ID is required');

    const formData = new FormData();

    // Append theme fields
    Object.entries(data.theme).forEach(([key, value]) => {
        formData.append(`theme[${key}]`, value);
    });

    // Functional Backgrounds
    (data.functionalBackgrounds as FunctionalBackgroundItem[]).forEach((bg, index) => {
        formData.append(`functionalBackgrounds[${index}][elementKey]`, bg.elementKey);
        formData.append(`functionalBackgrounds[${index}][labelText]`, bg.labelText);
        formData.append(`functionalBackgrounds[${index}][type]`, bg.type);
        formData.append(
            `functionalBackgrounds[${index}][isActive]`,
            bg.isActive ? 'true' : 'false',
        );

        if (bg.desktopImageUrl)
            formData.append(`functionalBackgrounds[${index}][desktopImageUrl]`, bg.desktopImageUrl);
        if (bg.mobileImageUrl)
            formData.append(`functionalBackgrounds[${index}][mobileImageUrl]`, bg.mobileImageUrl);

        const desktopFile = data.functionalBackgroundFiles?.[`backgroundImage_desktop_${index}`];
        if (desktopFile) formData.append(`backgroundImage_desktop_${index}`, desktopFile);

        const mobileFile = data.functionalBackgroundFiles?.[`backgroundImage_mobile_${index}`];
        if (mobileFile) formData.append(`backgroundImage_mobile_${index}`, mobileFile);
    });

    // Logos
    ['lightThemeLogo', 'darkThemeLogo', 'mobileLogo', 'textLogo'].forEach((key) => {
        const file = data[key as keyof typeof data];
        if (file instanceof File) formData.append(key, file);
    });

    // Favicons
    ['faviconIcon', 'faviconSvg', 'faviconPng'].forEach((key) => {
        const file = data[key as keyof typeof data];
        if (file instanceof File) formData.append(key, file);
    });

    // Removed flags
    Object.keys(data.removedLogos || {}).forEach((key) => formData.append(key, ''));
    Object.keys(data.removedFavicons || {}).forEach((key) => formData.append(key, ''));

    return Fetch.put(`${ANNOUNCEMENT_API_BASE_URL}/cms/branding/${finalTenantId}`, {
        body: formData,
        isFormData: true,
    });
};

export interface RemoveBrandingAssetsPayload {
    logos?: Partial<
        Record<'lightThemeLogo' | 'darkThemeLogo' | 'mobileLogo' | 'textLogo', boolean>
    >;
    favicons?: Partial<Record<'faviconIcon' | 'faviconSvg' | 'faviconPng', boolean>>;
    functionalBackground?: {
        backgroundId: string;
        desktopImageUrl?: null;
        mobileImageUrl?: null;
    };
}

export const removeBrandingAssets = async (
    data: RemoveBrandingAssetsPayload,
    tenantId?: string,
) => {
    const finalTenantId = tenantId || getTenantId();
    if (!finalTenantId) throw new Error('Tenant ID is required');

    const body: Record<string, unknown> = {};

    if (data.logos) {
        body.logo = Object.fromEntries(
            Object.entries(data.logos)
                .filter(([_, value]) => value)
                .map(([k]) => [k, null]),
        );
    }

    if (data.favicons) {
        body.favicon = Object.fromEntries(
            Object.entries(data.favicons)
                .filter(([_, value]) => value)
                .map(([k]) => [k, null]),
        );
    }

    if (data.functionalBackground) {
        body.functionalBackground = data.functionalBackground;
    }

    return Fetch.delete(
        `${ANNOUNCEMENT_API_BASE_URL}/cms/branding/remove-assets/${finalTenantId}`,
        {
            body,
        },
    );
};
