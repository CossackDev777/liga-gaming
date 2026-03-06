import { TENANT_API_BASE_URL } from '@/lib/config';
import Fetch from '@/lib/api';
import {
    GetColorsResponseType,
    PutColorsRequestType,
    PutColorsResponseType,
} from '@/types/settingsTypes';

export const fetchColors = async (tenantId: string): Promise<GetColorsResponseType> => {
    try {
        const url = `${TENANT_API_BASE_URL}/tenants/${tenantId}/colors`;

        return await Fetch.get<GetColorsResponseType>(url, {
            credentials: 'include',
        });
    } catch (error) {
        console.error('Error fetching colors:', error);
        throw new Error(error instanceof Error ? error.message : 'Failed to fetch colors');
    }
};

export const putColors = async (
    tenantId: string,
    colorsRequest: PutColorsRequestType,
): Promise<{ success: boolean; data?: PutColorsResponseType; error?: string }> => {
    try {
        const url = `${TENANT_API_BASE_URL}/tenants/${tenantId}/colors`;

        const data = await Fetch.put<PutColorsRequestType, PutColorsResponseType>(url, {
            body: colorsRequest,
            credentials: 'include',
        });

        return { success: true, data };
    } catch (error) {
        console.error('Failed to update color:', error);
        return {
            success: false,
            error: error instanceof Error ? error.message : String(error),
        };
    }
};
