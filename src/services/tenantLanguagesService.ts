import { TENANT_API_BASE_URL } from '@/lib/config';
import Fetch from '@/lib/api';

export interface TenantLanguage {
    language_code: string;
    language_name: string;
    flag_emoji: string;
    is_default: boolean;
    is_active: boolean;
    display_order: number;
}

export interface TenantLanguagesResponse {
    id: string;
    languages: TenantLanguage[];
}

export async function getTenantLanguages(
    tenantId: string,
    activeOnly = true,
): Promise<TenantLanguagesResponse> {
    try {
        const url = `${TENANT_API_BASE_URL}/tenants/${tenantId}/languages?active_only=${activeOnly}`;

        return await Fetch.get<TenantLanguagesResponse>(url, {
            cache: 'no-store',
            credentials: 'include',
        });
    } catch (error) {
        console.error('Failed to fetch tenant languages:', error);
        throw error instanceof Error ? error : new Error('Failed to fetch tenant languages');
    }
}
