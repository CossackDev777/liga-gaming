import { PAYMENT_API_BASE_URL } from '@/lib/config';
import { getAccessToken, getTenantId } from '@/utils/authStorage';
import {
    MerchantBankAccount,
    MerchantAccountsResponse,
    CreateMerchantAccountParams,
    UpdateMerchantAccountParams,
} from '@/types/paymentTypes';

// Re-export types for convenience
export type { MerchantBankAccount, CreateMerchantAccountParams, UpdateMerchantAccountParams };

// ============ HELPER ============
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
            console.error('[Bank Config API] Error Response:', errorBody);

            // Handle nested error structure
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

            // Map error codes to user-friendly messages
            const userFriendlyErrors: Record<string, string> = {
                BANK_NOT_FOUND: 'Bank not found. Please verify the bank ID.',
                ACCOUNT_EXISTS:
                    'Account number already exists. Please use a different account number.',
                ACCOUNT_NOT_FOUND: 'Merchant account not found. Please refresh and try again.',
                INVALID_LIMITS:
                    'Invalid limit configuration. Daily limit must be greater than 0 and monthly limit must be greater than daily limit.',
                QR_IMAGE_REQUIRED: 'QR image URL is required when QR code is enabled.',
                PENDING_DEPOSITS:
                    'Cannot close account with pending deposits. Please complete or reassign pending deposits first.',
                INVALID_STATUS: 'Invalid status value provided.',
                UPDATE_FAILED: 'Failed to update merchant account. Please try again.',
            };

            if (errorBody.error_code && userFriendlyErrors[errorBody.error_code]) {
                errorMessage = userFriendlyErrors[errorBody.error_code];
            }
        } else {
            const text = await response.text();
            if (text) errorMessage = text;
        }
    } catch (parseError) {
        console.error('[Bank Config API] Could not parse error response:', parseError);
    }

    throw new Error(errorMessage || defaultMessage);
};

// ============ TYPES ============

export interface FetchMerchantAccountsParams {
    tenantId?: string; // Optional since we get from headers
    page?: number;
    page_size?: number;
    status?: 'active' | 'closed' | 'capped' | 'ACTIVE' | 'CLOSED' | 'CAPPED';
    currency?: string;
    type?: 'deposit' | 'withdrawal';
    bank_id?: string;
    search?: string;
}

export interface CreateMerchantAccountResponse {
    message: string;
    account_id?: string;
    timestamp: number;
    request_id: string;
}

export interface UpdateMerchantAccountResponse {
    success: boolean;
    message: string;
    timestamp: number;
    request_id: string;
}

// ============ API FUNCTIONS ============

/**
 * List all merchant accounts with filtering and search
 * GET /payment/merchant-accounts
 */
export async function fetchMerchantAccounts(
    params: FetchMerchantAccountsParams = {},
): Promise<MerchantAccountsResponse> {
    const { page = 1, page_size = 20, status, currency, type, bank_id, search } = params;

    const queryParams = new URLSearchParams({
        page: page.toString(),
        page_size: page_size.toString(),
    });

    if (status) {
        queryParams.append('status', status.toUpperCase());
    }
    if (currency) queryParams.append('currency', currency);
    if (type) queryParams.append('type', type);
    if (bank_id) queryParams.append('bank_id', bank_id);
    if (search && search.length >= 3) queryParams.append('search', search);

    const response = await fetch(
        `${PAYMENT_API_BASE_URL}/payment/merchant-accounts?${queryParams.toString()}`,
        {
            method: 'GET',
            headers: getHeaders(),
            cache: 'no-store',
        },
    );

    if (!response.ok) {
        await handleApiError(response, 'Failed to fetch merchant accounts');
    }

    return response.json();
}

/**
 * Create merchant account
 * POST /payment/merchant-accounts
 */
export async function createMerchantAccount(
    tenantId: string,
    data: CreateMerchantAccountParams,
): Promise<CreateMerchantAccountResponse> {
    console.log('=== CREATE MERCHANT ACCOUNT REQUEST ===');
    console.log('Tenant ID:', tenantId);
    console.log('Payload:', JSON.stringify(data, null, 2));

    const response = await fetch(`${PAYMENT_API_BASE_URL}/payment/merchant-accounts`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(data),
        cache: 'no-store',
    });

    if (!response.ok) {
        await handleApiError(response, 'Failed to create merchant account');
    }

    return response.json();
}

/**
 * Update merchant account (status, limits, details)
 * PATCH /payment/merchant-accounts/{accountId}
 */
export async function updateMerchantAccount(
    tenantId: string,
    accountId: string,
    data: UpdateMerchantAccountParams,
): Promise<UpdateMerchantAccountResponse> {
    console.log('=== UPDATE MERCHANT ACCOUNT REQUEST ===');
    console.log('Tenant ID:', tenantId);
    console.log('Account ID:', accountId);
    console.log('Payload:', JSON.stringify(data, null, 2));

    const response = await fetch(`${PAYMENT_API_BASE_URL}/payment/merchant-accounts/${accountId}`, {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify(data),
        cache: 'no-store',
    });

    if (!response.ok) {
        await handleApiError(response, 'Failed to update merchant account');
    }

    return response.json();
}

/**
 * Get single merchant account details
 * GET /payment/merchant-accounts/{accountId}
 */
export async function getMerchantAccount(accountId: string): Promise<MerchantBankAccount> {
    const response = await fetch(`${PAYMENT_API_BASE_URL}/payment/merchant-accounts/${accountId}`, {
        method: 'GET',
        headers: getHeaders(),
        cache: 'no-store',
    });

    if (!response.ok) {
        await handleApiError(response, 'Failed to fetch merchant account details');
    }

    return response.json();
}

/**
 * Upload QR image for merchant account
 * POST /payment/upload
 */
export interface UploadResponse {
    url: string;
    type: string;
    original_name: string;
    size: number;
    timestamp: number;
}

export async function uploadMerchantQrImage(
    file: File,
    accountId: string,
): Promise<UploadResponse> {
    const token = getAccessToken();
    const tenantId = getTenantId();
    const userId = getUserIdFromToken();

    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', 'merchant_qr_image');
    formData.append('account_id', accountId);

    const response = await fetch(`${PAYMENT_API_BASE_URL}/payment/upload`, {
        method: 'POST',
        headers: {
            // Note: Don't set Content-Type for FormData - browser sets it with boundary
            ...(token && { Authorization: `Bearer ${token}` }),
            ...(tenantId && { 'X-Tenant-ID': tenantId }),
            ...(userId && { 'X-Admin-User-ID': userId }),
            'X-Request-ID': `req-${Date.now()}`,
        },
        body: formData,
    });

    if (!response.ok) {
        await handleApiError(response, 'Failed to upload QR image');
    }

    return response.json();
}
