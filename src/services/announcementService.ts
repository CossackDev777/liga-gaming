import { ANNOUNCEMENT_API_BASE_URL } from '@/lib/config';
import Fetch from '@/lib/api';
import {
    NewContactConfigurationBody,
    UpdateContactConfigurationRequest,
} from '@/types/contactManagementType';
import { CreateLocalizationRequest } from '@/types/localizationManagementTypes';

export const getContactConfiguration = async (tenantId: string) => {
    try {
        return await Fetch.get(`${ANNOUNCEMENT_API_BASE_URL}/contact-configuration/${tenantId}`);
    } catch (error) {
        throw error;
    }
};

export const updateContactConfiguration = async (
    configurationId: string,
    data: UpdateContactConfigurationRequest,
) => {
    try {
        return await Fetch.put(
            `${ANNOUNCEMENT_API_BASE_URL}/contact-configuration/${configurationId}`,
            {
                body: data,
            },
        );
    } catch (error) {
        throw new Error(`Failed to update contact configuration. ${error}`);
    }
};

export const createContactConfiguration = async (data: NewContactConfigurationBody) => {
    try {
        return await Fetch.post(`${ANNOUNCEMENT_API_BASE_URL}/contact-configuration`, {
            body: data,
        });
    } catch (error) {
        throw new Error(`Failed to create contact configuration. ${error}`);
    }
};

export const deleteSocialMedia = async (socialId: string) => {
    try {
        return await Fetch.delete(`${ANNOUNCEMENT_API_BASE_URL}/contact-configuration/${socialId}`);
    } catch (error) {
        throw new Error(`Failed to delete social media. ${error}`);
    }
};

export const getLocalizationList = async (tenantId: string) => {
    try {
        return await Fetch.get(`${ANNOUNCEMENT_API_BASE_URL}/localization/${tenantId}`);
    } catch (error) {
        throw error;
    }
};

export const createLocalization = async (data: CreateLocalizationRequest) => {
    try {
        return await Fetch.post(`${ANNOUNCEMENT_API_BASE_URL}/localization`, {
            body: data,
        });
    } catch (error) {
        throw new Error(`Failed to create localization. ${error}`);
    }
};
