import { ANNOUNCEMENT_API_BASE_URL } from '@/lib/config';
import Fetch from '@/lib/api';
import { ApiError } from '@/lib/api-utils';
import {
    GetVipSystemsResponse,
    GetVipSystemsParams,
    AddVipSystemRequest,
    UpdateVipSystemRequest,
} from '@/types/vipSystemTypes';

export async function getVipSystems({
    page_name = [],
    vip_tier = [],
    page = 1,
    page_size = 20,
}: GetVipSystemsParams): Promise<GetVipSystemsResponse> {
    const params = new URLSearchParams({
        page: page.toString(),
        page_size: page_size.toString(),
    });
    if (page_name.length) params.append('page_name', page_name.join(','));
    if (vip_tier.length) params.append('vip_tier', vip_tier.join(','));

    try {
        return await Fetch.get(
            `${ANNOUNCEMENT_API_BASE_URL}/api/cms/vipsystems?${params.toString()}`,
        );
    } catch (error) {
        if (error instanceof ApiError) {
            const userFriendlyErrors: Record<string, string> = {
                INVALID_PARAMETER: 'One or more query parameters are invalid.',
                INVALID_DATE_RANGE: 'The start date cannot be later than the end date.',
                INVALID_PAGE_SIZE: 'Page size cannot exceed 100.',
                UNAUTHORIZED: 'Your session has expired or you are not authorized.',
                PERMISSION_DENIED: 'You do not have permission to view vipsystems.',
                TENANT_ACCESS_DENIED: "You cannot access this tenant's data.",
                INTERNAL_ERROR: 'An unexpected server error occurred. Please try again later.',
                SERVICE_UNAVAILABLE:
                    'The analytics service is currently unavailable. Please try again later.',
            };
            throw new Error(
                userFriendlyErrors[error.code] || error.message || 'Failed to fetch vipsystems',
            );
        }
        throw error;
    }
}
export async function submitAddVipSystem(request: AddVipSystemRequest) {
    try {
        const res = await Fetch.post('/api/cms/vipsystems', {
            body: JSON.stringify(request),
        });
        return { success: true, res };
    } catch (error) {
        console.error('Submit add vip-system failed:', error);
        if (error instanceof Error) {
            return { success: false, error: error.message };
        }
        return { success: false, error: 'Unknown error occurred' };
    }
}

export async function getVipSystemById(vip_config_id: string) {
    try {
        return await Fetch.get(`${ANNOUNCEMENT_API_BASE_URL}/api/cms/vipsystems/${vip_config_id}`);
    } catch (error) {
        if (error instanceof ApiError) {
            const userFriendlyErrors: Record<string, string> = {
                UNAUTHORIZED: 'Missing or invalid JWT token.',
                PERMISSION_DENIED: 'You do not have permission to view vipSystems.',
                TENANT_ACCESS_DENIED: "You cannot access this tenant's vipSystems.",
                FIXCONTENT_NOT_FOUND: 'The vipSystem does not exist.',
                INTERNAL_ERROR: 'A server error occurred. Please try again later.',
            };

            throw new Error(
                userFriendlyErrors[error.code] ||
                    error.message ||
                    'Failed to fetch vipSystem details',
            );
        }
        throw error;
    }
}
export async function submitUpdateVipSystem(
    request: UpdateVipSystemRequest,
    vip_config_id: string,
) {
    try {
        const res = await Fetch.patch(
            `${ANNOUNCEMENT_API_BASE_URL}/api/cms/vipsystems/${vip_config_id}`,
            {
                body: JSON.stringify(request),
            },
        );
        return { success: true, res };
    } catch (error) {
        console.error('Submit edit vip-systems failed:', error);
        if (error instanceof ApiError) {
            return { success: false, error: error.message };
        }
        return { success: false, error: 'Unknown error occurred' };
    }
}
