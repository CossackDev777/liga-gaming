import { ANNOUNCEMENT_API_BASE_URL } from '@/lib/config';
import {
    NewContactConfigurationBody,
    UpdateContactConfigurationRequest,
} from '@/types/contactManagementType';
import Fetch from '@/lib/api';

export const getContactConfiguration = async (tenantId: string) => {
    try {
        return await Fetch.get(`${ANNOUNCEMENT_API_BASE_URL}/contact-configuration/${tenantId}`);
    } catch (error) {
        throw error;
    }
};

export const updateContactConfiguration = async (
    configurationId: string,

    data: UpdateContactConfigurationRequest & {
        socialMediaContactsFiles?: File[];
    },
) => {
    const url = `${ANNOUNCEMENT_API_BASE_URL}/contact-configuration/${configurationId}`;

    const formData = new FormData();

    const safeAppend = (key: string, value: string | number | boolean | File) => {
        if (value !== undefined && value !== null) {
            formData.append(key, value.toString());
        }
    };

    safeAppend('email', data.email);
    safeAppend('tenant_id', data.tenant_id);

    data.contacts?.forEach((item, index) => {
        safeAppend(`contacts[${index}][buttonName]`, item.buttonName);
        safeAppend(`contacts[${index}][type]`, item.type);
        safeAppend(`contacts[${index}][url]`, item.url);
        safeAppend(`contacts[${index}][apiKey]`, item.apiKey);
        safeAppend(`contacts[${index}][position]`, item.position);
        safeAppend(`contacts[${index}][language]`, item.language);

        if (item.thumbNailUrl && !(item.thumbNailFile instanceof File)) {
            safeAppend(`contacts[${index}][thumbNailUrl]`, item.thumbNailUrl);
        }
        if (item.thumbNailFile instanceof File) {
            formData.append(`contactThumbNail_${index}`, item.thumbNailFile);
        }
    });

    data.socialMediaContacts?.forEach((item, i) => {
        if (item.iconFile) {
            formData.append(`socialIcon_${i}`, item.iconFile);
        }
        if (item.social_media_contact_id) {
        }
        if (item.profileUrl) {
            formData.append(`socialMediaContacts[${i}][profileUrl]`, item.profileUrl);
        }

        if (item.iconUrl && !item.iconFile) {
            formData.append(`socialMediaContacts[${i}][iconUrl]`, item.iconUrl);
        }
    });

    try {
        return await Fetch.put(url, {
            body: formData,
        });
    } catch (error) {
        throw new Error(`Failed to update contact configuration. ${error}`);
    }
};

export const createContactConfiguration = async (data: NewContactConfigurationBody) => {
    const url = `${ANNOUNCEMENT_API_BASE_URL}/contact-configuration`;

    const formData = new FormData();

    const safeAppend = (key: string, value: string | number | boolean) => {
        if (value !== undefined && value !== null) {
            formData.append(key, value.toString());
        }
    };

    safeAppend('email', data.email);
    safeAppend('tenant_id', data.tenant_id);
    data.contacts.forEach((item, i) => {
        safeAppend(`contacts[${i}][buttonName]`, item.buttonName);
        safeAppend(`contacts[${i}][type]`, item.type);
        safeAppend(`contacts[${i}][url]`, item.url);
        safeAppend(`contacts[${i}][apiKey]`, item.apiKey);
        safeAppend(`contacts[${i}][position]`, item.position);
        safeAppend(`contacts[${i}][language]`, item.language);

        if (item.thumbNailUrl) {
            formData.append(`contactThumbNail_${i}`, item.thumbNailUrl);
        }
    });

    data.socialMediaContacts?.forEach((item, i) => {
        if (item.iconFile) {
            formData.append(`socialIcon_${i}`, item.iconFile);
        }

        if (item.profileUrl) {
            formData.append(`socialMediaContacts[${i}][profileUrl]`, item.profileUrl);
        }
    });

    try {
        return await Fetch.post(url, {
            body: formData,
        });
    } catch (error) {
        throw new Error(`Failed to update contact configuration. ${error}`);
    }
};

export const deleteSocialMedia = async (socialId: string) => {
    const url = `${ANNOUNCEMENT_API_BASE_URL}/contact-configuration/${socialId}`;
    try {
        return await Fetch.delete(url);
    } catch (error) {
        throw new Error(`Failed to delete social media. ${error}`);
    }
};

export const deleteContactLanguage = async (contactId: string) => {
    const deleteLangUrl = `${ANNOUNCEMENT_API_BASE_URL}/contact-configuration/contact/${contactId}`;

    try {
        return await Fetch.delete(deleteLangUrl);
    } catch (error) {
        throw new Error(
            `Failed to delete language from configuration '${contactId}'. 
             ${error}`,
        );
    }
};
