<<<<<<< HEAD
import { getAccessToken, getTenantId } from '@/utils/authStorage';
import { randomUUID } from 'crypto';
=======
import { getAccessToken, getAdminUserId, getTenantId } from '@/utils/authStorage';
>>>>>>> f8310febede7bbc14f2fae096ddc740a8afb8d58

export interface ApiErrorResponse {
    message?: string;
    code?: string;
    errors?: Record<string, string[]>;
}

export class ApiError extends Error {
    constructor(
        public code: string,
        public statusCode: number,
        message: string,
        public details?: ApiErrorResponse,
    ) {
        super(message);
        this.name = 'ApiError';
    }
}

export const getApiHeaders = async (additionalHeaders?: HeadersInit): Promise<HeadersInit> => {
    const token = getAccessToken();
    const tenantId = getTenantId();
<<<<<<< HEAD
    const requestId = randomUUID();
=======
    const requestId = crypto.randomUUID();
>>>>>>> f8310febede7bbc14f2fae096ddc740a8afb8d58

    return {
        'Content-Type': 'application/json',
        ...(tenantId && { 'x-tenant-id': tenantId }),
        ...(ipAddress && { 'X-IP-Address': ipAddress }),
        ...(adminUserId && { 'X-Admin-User-ID': adminUserId }),
        ...{ 'X-Request-ID': requestId },
        ...(token && { Authorization: `Bearer ${token}` }),
        ...(requestId && { 'x-request-id': requestId }),
        ...additionalHeaders,
    };
};

export const handleApiResponse = async <T>(
    response: Response,
    defaultErrorMessage = 'An error occurred',
): Promise<T> => {
    if (!response.ok) {
        const error = (await response.json().catch(() => ({
            message: defaultErrorMessage,
        }))) as ApiErrorResponse;

        throw new ApiError(
            error.code || 'UNKNOWN_ERROR',
            response.status,
            error.message || defaultErrorMessage,
            error,
        );
    }

    return response.json();
};

async function getIPAddress() {
    const res = await fetch('https://api.ipify.org?format=json');
    const data = await res.json();
    return data.ip;
}
