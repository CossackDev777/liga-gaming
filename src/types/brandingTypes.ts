export type ColorId = 'primary' | 'secondary' | 'background' | 'accent' | 'text';

export interface ColorConfig {
    id: ColorId;
    label: string;
    initialValue: string;
}

export interface BrandingFormInputs {
    themeSelection: string;

    primaryColor: string;
    secondaryColor: string;
    backgroundColor: string;
    accentColor: string;
    textColor: string;

    lightThemeLogo: File | string | null;
    darkThemeLogo: File | string | null;
    mobileLogo: File | string | null;
    textLogo: File | string | null;

    faviconIcon: File | string | null;
    faviconSvg: File | string | null;
    faviconPng: File | string | null;

    functionalBackgrounds: {
        id: string;
        elementKey: string;
        type: BackgroundType;
        labelText: string;
        isActive: boolean;
        desktopImageUrl: string | null;
        mobileImageUrl: string | null;
    }[];
}

export const colorFields: ColorConfig[] = [
    { id: 'primary', label: 'Primary Color', initialValue: '#243E3B' },
    { id: 'secondary', label: 'Secondary Color', initialValue: '#343E3B' },
    { id: 'background', label: 'Background Color', initialValue: '#243E3B' },
    { id: 'accent', label: 'Accent Color', initialValue: '#243E3B' },
    { id: 'text', label: 'Text Color', initialValue: '#34E3EB' },
];

export interface FunctionalBackgroundResponse {
    id: string;
    elementKey: string;
    labelText: string;
    desktopImageUrl: string | null;
    mobileImageUrl: string | null;
    isActive: boolean;
}

export interface BrandingLogosResponse {
    lightThemeLogo?: string | null;
    darkThemeLogo?: string | null;
    mobileLogo?: string | null;
    textLogo?: string | null;
}

export interface BrandingLogosResponse {
    lightThemeLogo?: string | null;
    darkThemeLogo?: string | null;
    mobileLogo?: string | null;
    textLogo?: string | null;
}

export interface BrandingFaviconsResponse {
    faviconIcon?: string | null;
    faviconSvg?: string | null;
    faviconPng?: string | null;
}
export interface BrandingThemeResponse {
    themeName: string;
    primaryColor: string;
    secondaryColor: string;
    backgroundColor: string;
    accentColor: string;
    textColor: string;
}
export interface BrandingApiResponse {
    id: string;
    theme: BrandingThemeResponse;
    logos: BrandingLogosResponse;
    favicons: BrandingFaviconsResponse;
    functionalBackgrounds: FunctionalBackgroundResponse[];
}
export interface FunctionalBackgroundItem {
    id?: string;
    elementKey: string;
    labelText: string;
    type: BackgroundType;
    desktopImageUrl?: string | null;
    mobileImageUrl?: string | null;
    isActive: boolean;
}

export interface UpdateBrandingPayload {
    theme: {
        themeName: string;
        primaryColor: string;
        secondaryColor: string;
        backgroundColor: string;
        accentColor: string;
        textColor: string;
    };

    functionalBackgrounds: {
        elementKey: string;
        labelText: string;
        type: BackgroundType;
        desktopImageUrl: string | null;
        mobileImageUrl: string | null;
        isActive: boolean;
    }[];

    functionalBackgroundFiles?: Record<string, File>;

    lightThemeLogo?: File | null;
    darkThemeLogo?: File | null;
    mobileLogo?: File | null;
    textLogo?: File | null;

    faviconIcon?: File | null;
    faviconSvg?: File | null;
    faviconPng?: File | null;
}

export enum BackgroundType {
    DESKTOP = 'DESKTOP',
    MOBILE = 'MOBILE',
}
export interface BrandingConfigurationResponse {
    theme?: {
        themeName: string;
        primaryColor: string;
        secondaryColor: string;
        backgroundColor: string;
        accentColor: string;
        textColor: string;
    };
    logos?: {
        lightThemeLogo?: string | null;
        darkThemeLogo?: string | null;
        mobileLogo?: string | null;
        textLogo?: string | null;
    };
    favicons?: {
        faviconIcon?: string | null;
        faviconSvg?: string | null;
        faviconPng?: string | null;
    };
    functionalBackgrounds?: FunctionalBackgroundItem[];
}
