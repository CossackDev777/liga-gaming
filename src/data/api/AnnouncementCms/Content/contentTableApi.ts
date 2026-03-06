import { ANNOUNCEMENT_API_BASE_URL } from '@/lib/config';
import { AddFixContentRequest, EditFixContentRequest } from '@/types/announcementCmsTypes';
import Fetch from '@/lib/api';
import { ApiError } from '@/lib/api-utils';

export async function submitAddFixContent(request: AddFixContentRequest) {
    try {
        const res = await Fetch.post(`${ANNOUNCEMENT_API_BASE_URL}/api/cms/contents/fix-contents`, {
            body: JSON.stringify(request),
        });
        return { success: true, res };
    } catch (error) {
        console.error('Submit add fix-content failed:', error);
        if (error instanceof Error) {
            return { success: false, error: error.message };
        }
        return { success: false, error: 'Unknown error occurred' };
    }
}
export async function getFixContentById(id: string) {
    try {
        return await Fetch.get(`${ANNOUNCEMENT_API_BASE_URL}/api/cms/contents/fix-contents/${id}`);
    } catch (error) {
        if (error instanceof ApiError) {
            const userFriendlyErrors: Record<string, string> = {
                UNAUTHORIZED: 'Missing or invalid JWT token.',
                PERMISSION_DENIED: 'You do not have permission to view fix-contents.',
                TENANT_ACCESS_DENIED: "You cannot access this tenant's fix-contents.",
                FIXCONTENT_NOT_FOUND: 'The fix-content does not exist.',
                INTERNAL_ERROR: 'A server error occurred. Please try again later.',
            };

            throw new Error(
                userFriendlyErrors[error.code] ||
                    error.message ||
                    'Failed to fetch fix-content details',
            );
        }
        throw error;
    }
}
export async function submitEditFixContent(id: string, request: EditFixContentRequest) {
    try {
        const res = await Fetch.patch(
            `${ANNOUNCEMENT_API_BASE_URL}/api/cms/contents/fix-contents/${id}`,
            {
                body: JSON.stringify(request),
            },
        );
        return { success: true, res };
    } catch (error) {
        console.error('Submit edit fix-content failed:', error);
        if (error instanceof Error) {
            return { success: false, error: error.message };
        }
        return { success: false, error: 'Unknown error occurred' };
    }
}
export async function delFixContent(id: string, reason?: string) {
    const body: Record<string, string> = {};
    body.reason = reason ?? 'No reason provided';
    try {
        return await Fetch.delete(
            `${ANNOUNCEMENT_API_BASE_URL}/api/cms/contents/fix-contents/${id}`,
            {
                body: Object.keys(body).length ? JSON.stringify(body) : undefined,
            },
        );
    } catch (error) {
        if (error instanceof ApiError) throw new Error('Failed to delete fix-content');
        throw error;
    }
}
