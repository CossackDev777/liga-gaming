export interface CreateLocalizationRequest {
    tenant_id: string;
    displayName: string;
    officialName: string;
    nativeName: string;
    textDirection: string;
    code: string;
    status: string;
    flagUrl: string;
    defaultLanguageLabel: string;
}

export interface LocalizationItem {
    id: string;
    tenant_id: string;
    displayName: string;
    officialName: string;
    nativeName: string;
    textDirection: string;
    fileKey: string;
    code: string;
    status: string;
    flagImage: string;
    flagUrl: string;
    defaultLanguageLabel: string;
}
