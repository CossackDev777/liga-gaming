export interface SocialMediaContactForm {
    social_media_contact_id?: string;
    profileUrl: string;
    iconUrl?: string;
    iconFile?: File;
}

export interface SocialMediaData {
    social_media_contact_id?: string;
    profileUrl?: string;
    iconUrl?: string | null;
    iconFile?: File | null;
}
export interface ContactConfigurationResponse {
    id: string;
    configurationId: string;
    tenantId: string;
    emailAddress: string;
    contacts: ContactItem[];
    socialMediaContacts: SocialMediaContactItem[];
}

export interface ContactItem {
    id: string;
    configurationId: string;
    buttonName: string;
    type: string;
    url: string;
    apiKey: string;
    position: string;
    language: string;
    config: string;
    thumbNailUrl?: string;
    thumbNailFile?: File;
}

export interface SocialMediaContactItem {
    social_media_contact_id: string;
    configurationId: string;
    tenant_id: string;
    platformIconUrl?: string;
    profileUrl?: string;
    iconUrl?: string;
    config?: string;
    iconFile?: File;
}

export type NewContactConfigurationBody = {
    email: string;
    tenant_id: string;
    contacts: {
        buttonName: string;
        type: string;
        url: string;
        apiKey: string;
        position: string;
        language: string;
        thumbNailUrl?: string;
    }[];
    socialMediaContacts?: {
        iconUrl?: string;
        profileUrl?: string;
        iconFile?: File;
    }[];
};

export type UpdateContactConfigurationRequest = {
    email: string;
    tenant_id: string;
    contacts: {
        language: string;
        buttonName: string;
        type: string;
        url: string;
        apiKey: string;
        position: string;
        thumbNailUrl?: string;
        thumbNailFile?: File;
    }[];
    socialMediaContacts: {
        social_media_contact_id?: string;
        profileUrl?: string;
        iconUrl?: string;
        iconFile?: File;
    }[];
};

export type LanguageOption = {
    label: string;
    value: string;
    subLabel?: string;
    flag?: string;
};
