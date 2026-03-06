import { PAYMENT_API_BASE_URL } from '@/lib/config';
import { getAccessToken, getTenantId } from '@/utils/authStorage';
import {
    Bank,
    CreateBankParams,
    UpdateBankParams,
    FetchBanksParams,
    BanksResponse,
    CreateBankResponse,
    UpdateBankResponse,
    DeleteBankResponse,
} from '@/types/paymentTypes';

// Re-export types for convenience
export type {
    Bank,
    CreateBankParams,
    UpdateBankParams,
    FetchBanksParams,
    BanksResponse,
    CreateBankResponse,
    UpdateBankResponse,
    DeleteBankResponse,
};

// ============ HELPER FUNCTIONS ============

const getUserIdFromToken = (): string | null => {
    const token = getAccessToken();
    if (!token) return null;

    try {
        const parts = token.split('.');
        if (parts.length !== 3) return null;
        const payload = JSON.parse(atob(parts[1]));
        return payload.sub || null;
    } catch {
        return null;
    }
};

const getHeaders = (): HeadersInit => {
    const token = getAccessToken();
    const tenantId = getTenantId();
    const userId = getUserIdFromToken();

    return {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...(tenantId && { 'X-Tenant-ID': tenantId }),
        ...(userId && { 'X-Admin-User-ID': userId }),
        'X-Request-ID': `req-${Date.now()}`,
    };
};

const handleApiError = async (response: Response, defaultMessage: string): Promise<never> => {
    let errorMessage = `HTTP ${response.status}: ${response.statusText}`;

    try {
        const contentType = response.headers.get('content-type');
        if (contentType?.includes('application/json')) {
            const errorBody = await response.json();
            console.error('[Bank Management API] Error Response:', errorBody);

            if (errorBody.message && typeof errorBody.message === 'object') {
                errorMessage = errorBody.message.message || errorBody.message.error;
            } else {
                errorMessage =
                    errorBody.message ||
                    errorBody.error ||
                    errorBody.detail ||
                    (Array.isArray(errorBody.errors) ? errorBody.errors.join(', ') : null) ||
                    JSON.stringify(errorBody);
            }
        } else {
            const text = await response.text();
            if (text) errorMessage = text;
        }
    } catch (parseError) {
        console.error('[Bank Management API] Could not parse error response:', parseError);
    }

    throw new Error(errorMessage || defaultMessage);
};

// ============ API FUNCTIONS ============

/**
 * Fetch banks from global registry
 * GET /payment/banks
 */
export async function fetchBanks(params: FetchBanksParams = {}): Promise<BanksResponse> {
    const { page = 1, page_size = 20, ...restParams } = params;

    const queryParams = new URLSearchParams({
        page: page.toString(),
        page_size: page_size.toString(),
    });

    if (restParams.country) {
        queryParams.append('country', restParams.country);
    }
    if (restParams.currency) {
        queryParams.append('currency', restParams.currency);
    }
    if (restParams.status) {
        queryParams.append('status', restParams.status);
    }
    if (restParams.search && restParams.search.length >= 3) {
        queryParams.append('search', restParams.search);
    }

    const response = await fetch(
        `${PAYMENT_API_BASE_URL}/payment/banks?${queryParams.toString()}`,
        {
            method: 'GET',
            headers: getHeaders(),
            cache: 'no-store',
        },
    );

    if (!response.ok) {
        await handleApiError(response, 'Failed to fetch banks');
    }

    return response.json();
}

/**
 * Create new bank in global registry
 * POST /payment/banks
 */
export async function createBank(bankData: CreateBankParams): Promise<CreateBankResponse> {
    const response = await fetch(`${PAYMENT_API_BASE_URL}/payment/banks`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(bankData),
    });

    if (!response.ok) {
        const userFriendlyErrors: Record<string, string> = {
            BANK_CODE_EXISTS: 'Bank code already exists. Please use a different bank code.',
            INVALID_BANK_CODE:
                'Invalid bank code. Must be 3-50 uppercase alphanumeric characters with underscores.',
            INVALID_BANK_NAME: 'Invalid bank name. Must not be empty and under 200 characters.',
            INVALID_COUNTRY:
                'Invalid country code. Must be ISO 3166-1 alpha-2 format (e.g., TH, MY).',
            INVALID_CURRENCY: 'Invalid currency code. Must be ISO 4217 format (e.g., THB, MYR).',
        };

        try {
            const errorBody = await response.json();
            const errorCode = errorBody.error_code || errorBody.error;

            // Handle nested message object
            let errorMessage: string;
            if (errorBody.message && typeof errorBody.message === 'object') {
                errorMessage =
                    errorBody.message.message || errorBody.message.error || 'Failed to create bank';
            } else {
                errorMessage = errorBody.message || errorBody.error || 'Failed to create bank';
            }

            const friendlyMessage = userFriendlyErrors[errorCode] || errorMessage;
            throw new Error(friendlyMessage);
        } catch (e) {
            if (e instanceof Error && e.message !== 'Failed to create bank') {
                throw e;
            }
            await handleApiError(response, 'Failed to create bank');
        }
    }

    return response.json();
}

/**
 * Update bank details or status
 * PATCH /payment/banks/{bankId}
 */
export async function updateBank(
    bankId: string,
    updates: UpdateBankParams,
): Promise<UpdateBankResponse> {
    const response = await fetch(`${PAYMENT_API_BASE_URL}/payment/banks/${bankId}`, {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify(updates),
    });

    if (!response.ok) {
        const userFriendlyErrors: Record<string, string> = {
            BANK_NOT_FOUND: 'Bank not found. Please refresh and try again.',
            INVALID_BANK_NAME: 'Invalid bank name. Must be under 200 characters.',
            INVALID_STATUS: 'Invalid status value. Must be either "ACTIVE" or "INACTIVE".',
            UPDATE_FAILED: 'Failed to update bank. Please try again.',
            CONFLICT: 'Cannot deactivate bank with active merchant accounts.',
        };

        try {
            const errorBody = await response.json();
            const errorCode = errorBody.error_code || errorBody.error;

            // Handle nested message object: { message: { message: "...", error: "..." } }
            let errorMessage: string;
            if (errorBody.message && typeof errorBody.message === 'object') {
                errorMessage =
                    errorBody.message.message || errorBody.message.error || 'Failed to update bank';
            } else {
                errorMessage = errorBody.message || errorBody.error || 'Failed to update bank';
            }

            const friendlyMessage = userFriendlyErrors[errorCode] || errorMessage;
            throw new Error(friendlyMessage);
        } catch (e) {
            if (e instanceof Error && e.message !== 'Failed to update bank') {
                throw e;
            }
            await handleApiError(response, 'Failed to update bank');
        }
    }

    return response.json();
}

/**
 * Delete bank from global registry (soft delete)
 * DELETE /payment/banks/{bankId}
 */
export async function deleteBank(bankId: string): Promise<DeleteBankResponse> {
    const response = await fetch(`${PAYMENT_API_BASE_URL}/payment/banks/${bankId}`, {
        method: 'DELETE',
        headers: getHeaders(),
    });

    if (!response.ok) {
        const userFriendlyErrors: Record<string, string> = {
            BANK_NOT_FOUND: 'Bank not found. Please refresh and try again.',
            BANK_IN_USE: 'Cannot delete bank. It has active merchant accounts associated with it.',
            DELETE_FAILED: 'Failed to delete bank. Please try again.',
        };

        try {
            const errorBody = await response.json();
            const errorCode = errorBody.error_code || errorBody.error;

            // Handle nested message object
            let errorMessage: string;
            if (errorBody.message && typeof errorBody.message === 'object') {
                errorMessage =
                    errorBody.message.message || errorBody.message.error || 'Failed to delete bank';
            } else {
                errorMessage = errorBody.message || errorBody.error || 'Failed to delete bank';
            }

            const friendlyMessage = userFriendlyErrors[errorCode] || errorMessage;
            throw new Error(friendlyMessage);
        } catch (e) {
            if (e instanceof Error && e.message !== 'Failed to delete bank') {
                throw e;
            }
            await handleApiError(response, 'Failed to delete bank');
        }
    }

    return response.json();
}

/**
 * Get single bank details
 * GET /payment/banks/{bankId}
 */
export async function getBank(bankId: string): Promise<Bank> {
    const response = await fetch(`${PAYMENT_API_BASE_URL}/payment/banks/${bankId}`, {
        method: 'GET',
        headers: getHeaders(),
        cache: 'no-store',
    });

    if (!response.ok) {
        await handleApiError(response, 'Failed to fetch bank details');
    }

    return response.json();
}
