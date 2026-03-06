import { ANNOUNCEMENT_API_BASE_URL } from '@/lib/config';
import {
    GetAnnouncementsResponse,
    GetAnnouncementsParams,
    AddAnnouncementRequest,
    EditAnnouncementRequest,
    EditAnnouncementStatusRequest,
} from '@/types/announcementTypes';
import Fetch from '@/lib/api';
import { ApiError } from '@/lib/api-utils';

export async function getAnnouncements({
    page = 1,
    page_size = 20,
    statuses = [],
    end_date,
    start_date,
    types = [],
    scopes = [],
    positions = [],
}: GetAnnouncementsParams): Promise<GetAnnouncementsResponse> {
    const params = new URLSearchParams({
        page: page.toString(),
        page_size: page_size.toString(),
    });
    if (statuses.length) params.append('status', statuses.join(','));
    if (start_date) params.append('start_date', start_date.toString());
    if (end_date) params.append('end_date', end_date.toString());
    if (types.length) params.append('status', types.join(','));
    if (scopes.length) params.append('status', scopes.join(','));
    if (positions.length) params.append('status', positions.join(','));

    try {
        return await Fetch.get<GetAnnouncementsResponse>(
            `${ANNOUNCEMENT_API_BASE_URL}/api/cms/announcements?${params.toString()}`,
        );
    } catch (error) {
        if (error instanceof ApiError) {
            const userFriendlyErrors: Record<string, string> = {
                INVALID_PARAMETER: 'One or more query parameters are invalid.',
                INVALID_DATE_RANGE: 'The start date cannot be later than the end date.',
                INVALID_PAGE_SIZE: 'Page size cannot exceed 100.',
                UNAUTHORIZED: 'Your session has expired or you are not authorized.',
                PERMISSION_DENIED: 'You do not have permission to view announcements.',
                TENANT_ACCESS_DENIED: "You cannot access this tenant's data.",
                INTERNAL_ERROR: 'An unexpected server error occurred. Please try again later.',
                SERVICE_UNAVAILABLE:
                    'The analytics service is currently unavailable. Please try again later.',
            };

            throw new Error(
                userFriendlyErrors[error.code] || error.message || 'Failed to fetch announcements',
            );
        }
        throw error;
    }
}
export async function getAnnouncementById(announcement_id: string) {
    try {
        return await Fetch.get(
            `${ANNOUNCEMENT_API_BASE_URL}/api/cms/announcements/${announcement_id}`,
        );
    } catch (error) {
        if (error instanceof ApiError) {
            const userFriendlyErrors: Record<string, string> = {
                UNAUTHORIZED: 'Missing or invalid JWT token.',
                PERMISSION_DENIED: 'You do not have permission to view announcements.',
                TENANT_ACCESS_DENIED: "You cannot access this tenant's announcements.",
                ANNOUNCEMENT_NOT_FOUND: 'The announcement does not exist.',
                INTERNAL_ERROR: 'A server error occurred. Please try again later.',
            };

            throw new Error(
                userFriendlyErrors[error.code] ||
                    error.message ||
                    'Failed to fetch announcement details',
            );
        }
        throw error;
    }
}
export async function delAnnouncement(announcement_id: string, reason?: string) {
    const body: Record<string, string> = {};
    body.reason = reason ?? 'No reason provided';
    try {
        return await Fetch.delete(
            `${ANNOUNCEMENT_API_BASE_URL}/api/cms/announcements/${announcement_id}`,
            {
                body: Object.keys(body).length ? body : undefined,
            },
        );
    } catch (error) {
        if (error instanceof ApiError) throw new Error('Failed to delete announcement');
        throw error;
    }
}
export async function submitAddAnnouncement(request: AddAnnouncementRequest) {
    try {
        const res = await Fetch.post(`${ANNOUNCEMENT_API_BASE_URL}/api/cms/announcements`, {
            body: request,
        });
        return { success: true, res };
    } catch (error) {
        console.error('Submit add announcement failed:', error);
        if (error instanceof Error) {
            return { success: false, error: error.message };
        }
        return { success: false, error: 'Unknown error occurred' };
    }
}
export async function submitEditAnnouncement(
    editAnnouncementId: string,
    request: EditAnnouncementRequest,
) {
    try {
        const res = await Fetch.patch(
            `${ANNOUNCEMENT_API_BASE_URL}/api/cms/announcements/${editAnnouncementId}`,
            {
                body: request,
            },
        );
        return { success: true, res };
    } catch (error) {
        console.error('Submit edit announcement failed:', error);
        if (error instanceof Error) {
            return { success: false, error: error.message };
        }
        return { success: false, error: 'Unknown error occurred' };
    }
}
export async function submitEditAnnouncementStatus(
    editAnnouncementId: string,
    request: EditAnnouncementStatusRequest,
) {
    try {
        const res = await Fetch.put(
            `${ANNOUNCEMENT_API_BASE_URL}/api/cms/announcements/${editAnnouncementId}/status`,
            {
                body: request,
            },
        );
        return { success: true, res };
    } catch (error) {
        console.error('Submit edit announcement status failed:', error);
        if (error instanceof Error) {
            return { success: false, error: error.message };
        }
        return { success: false, error: 'Unknown error occurred' };
    }
}
