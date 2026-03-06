import { TENANT_API_BASE_URL } from '@/lib/config';
import {
    ThemeAddResponse,
    ThemeData,
    ThemeDataType,
    ThemeEditRequest,
    ThemeEditResponse,
    ThemeFullInfoType,
} from '@/types/themeTypes';
import Fetch from '@/lib/api';

const fetchFromAPI = async (url: string) => {
    try {
        const data = await Fetch.get(url, {
            credentials: 'include',
        });
        return data ?? [];
    } catch (error: unknown) {
        console.error('Error fetching data:', error);
        if (error instanceof Error) {
            throw new Error(error.message || 'Failed to fetch data');
        }
        throw new Error('Failed to fetch data');
    }
};

export const fetchThemes = async (): Promise<ThemeData> => {
    const data = await fetchFromAPI(`${TENANT_API_BASE_URL}/themes`);
    return data as ThemeData;
};

export const submitTheme = async (
    payload: Partial<ThemeDataType>,
): Promise<{ success: boolean; data?: ThemeAddResponse; error?: string }> => {
    try {
        const url = `${TENANT_API_BASE_URL}/themes`;
        const data = await Fetch.post<ThemeDataType, ThemeAddResponse>(url, {
            body: payload,
            credentials: 'include',
        });

        return { success: true, data };
    } catch (error: unknown) {
        console.error('Submit theme failed:', error);
        if (error instanceof Error) {
            return { success: false, error: error.message };
        }
        return { success: false, error: 'Unknown error occurred' };
    }
};

export async function getThemeById(themeId: string): Promise<ThemeFullInfoType> {
    try {
        const url = `${TENANT_API_BASE_URL}/themes/${themeId}`;
        return await Fetch.get<ThemeFullInfoType>(url, {
            credentials: 'include',
        });
    } catch (error: unknown) {
        console.error('Error fetching data:', error);
        if (error instanceof Error) {
            throw new Error(error.message || 'Failed to fetch data');
        }
        throw new Error('Failed to fetch data');
    }
}

export async function editTheme(
    themeId: string,
    updatedValue: ThemeEditRequest,
): Promise<{ success: boolean; data?: ThemeEditResponse; error?: string }> {
    try {
        const data = await Fetch.put<ThemeEditRequest, ThemeEditResponse>(
            `${TENANT_API_BASE_URL}/themes/${themeId}`,
            {
                body: updatedValue,
                credentials: 'include',
            },
        );

        return { success: true, data };
    } catch (error: unknown) {
        console.error('Error updating theme:', error);
        if (error instanceof Error) {
            return { success: false, error: error.message };
        }
        return { success: false, error: 'Unknown error occurred' };
    }
}

export async function deleteTheme(themeId: string): Promise<boolean> {
    try {
        const url = `${TENANT_API_BASE_URL}/themes/${themeId}`;
        const data = await Fetch.delete<{ status: string }>(url, {
            credentials: 'include',
        });
        return data.status === 'deleted';
    } catch (error: unknown) {
        console.error(error);
        alert('Failed to theme domain.');
        return false;
    }
}
