import { API_BASE_URL } from '@/lib/config';
import type {
    VIPTiersResponse,
    UpdateVIPTierPayload,
    UpdateVIPTierResponse,
    UploadImageResponse,
} from '@/types/vipTier';

export const getVIPTiers = async (accessToken: string): Promise<VIPTiersResponse> => {
    const response = await fetch(`${API_BASE_URL}/vip/tiers`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
        },
    });

    if (!response.ok) {
        throw new Error(`Failed to fetch VIP tiers: ${response.statusText}`);
    }

    return response.json();
};

export const updateVIPTier = async (
    tierId: string,
    payload: UpdateVIPTierPayload,
    accessToken: string,
): Promise<UpdateVIPTierResponse> => {
    try {
        const response = await fetch(`${API_BASE_URL}/vip/tiers/${tierId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${accessToken}`,
            },
            body: JSON.stringify(payload),
        });

        const data = await response.json();

        if (!response.ok) {
            return {
                success: false,
                error: data?.error || data?.message || `HTTP Error ${response.status}`,
            };
        }

        return { success: true, data };
    } catch (error) {
        if (error instanceof Error) {
            return { success: false, error: error.message };
        }
        return { success: false, error: 'Unknown error occurred' };
    }
};

export const uploadVIPTierImage = async (
    tierId: string,
    imageFile: File,
    accessToken: string,
): Promise<UploadImageResponse> => {
    console.log('imageFile', imageFile);
    try {
        const formData = new FormData();
        formData.append('file', imageFile);
        console.log('formData', formData);
        const response = await fetch(`${API_BASE_URL}/vip/tiers/${tierId}/image`, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${accessToken}`,
            },
            body: formData,
        });

        const data = await response.json();

        if (!response.ok) {
            return {
                success: false,
                error: data?.error || data?.message || `HTTP Error ${response.status}`,
            };
        }

        return { success: true, data };
    } catch (error) {
        if (error instanceof Error) {
            return { success: false, error: error.message };
        }
        return { success: false, error: 'Unknown error occurred' };
    }
};

export const deleteVIPTierImage = async (
    tierId: string,
    accessToken: string,
): Promise<{ success: boolean; error?: string }> => {
    try {
        const response = await fetch(`${API_BASE_URL}/vip/tiers/${tierId}/image`, {
            method: 'DELETE',
            headers: {
                Authorization: `Bearer ${accessToken}`,
            },
        });

        if (!response.ok) {
            const data = await response.json();
            return {
                success: false,
                error: data?.error || data?.message || `HTTP Error ${response.status}`,
            };
        }

        return { success: true };
    } catch (error) {
        if (error instanceof Error) {
            return { success: false, error: error.message };
        }
        return { success: false, error: 'Unknown error occurred' };
    }
};
