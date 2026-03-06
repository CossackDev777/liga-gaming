import { PAYMENT_API_BASE_URL } from '@/lib/config';
import { getAccessToken, getTenantId } from '@/utils/authStorage';
import {
    Deposit,
    DetailedDeposit,
    DepositsResponse,
    CreateDepositParams,
    CreateDepositResponse,
    UpdateDepositParams,
    UpdateDepositResponse,
    FetchDepositsParams,
} from '@/types/paymentTypes';

// Re-export types for convenience
export type {
    Deposit,
    DetailedDeposit,
    DepositsResponse,
    CreateDepositParams,
    CreateDepositResponse,
    UpdateDepositParams,
    UpdateDepositResponse,
    FetchDepositsParams,
};

// ============ HELPERS ============

function getAdminUserIdFromToken(): string {
    const token = getAccessToken();
    if (!token) return '';

    try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        return payload.sub || payload.user_id || '';
    } catch {
        return '';
    }
}

function generateIdempotencyKey(operation: string, id?: string): string {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 8);
    return id ? `${operation}-${id}-${timestamp}-${random}` : `${operation}-${timestamp}-${random}`;
}

function getAuthHeaders(): Record<string, string> {
    const token = getAccessToken();
    const tenantId = getTenantId();
    const adminUserId = getAdminUserIdFromToken();

    const headers: Record<string, string> = {
        'Content-Type': 'application/json',
    };

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }
    if (tenantId) {
        headers['X-Tenant-ID'] = tenantId;
    }
    if (adminUserId) {
        headers['X-Admin-User-ID'] = adminUserId;
    }
    headers['X-Request-ID'] = `req-${Date.now()}`;

    return headers;
}

function getUserFriendlyError(errorCode: string, errorMessage?: string): string {
    const errorMap: Record<string, string> = {
        UNAUTHORIZED: 'Your session has expired. Please log in again.',
        FORBIDDEN: 'You do not have permission to perform this action.',
        USER_NOT_FOUND: 'User not found. Please verify the user ID.',
        USER_INACTIVE: 'User account is inactive and cannot make deposits.',
        CURRENCY_MISMATCH: "Currency does not match user's wallet currency.",
        DUPLICATE_REFERENCE: 'Reference number already exists. Please try again.',
        INVALID_AMOUNT: 'Amount must be greater than 0.',
        INVALID_BONUS_CODE: 'Bonus code not found or expired.',
        ADMIN_INSUFFICIENT_BALANCE: 'Admin wallet has insufficient balance.',
        WALLET_SERVICE_ERROR: 'Failed to process wallet transaction. Please try again.',
        DEPOSIT_NOT_FOUND: 'Deposit not found. Please refresh and try again.',
        INVALID_STATUS_TRANSITION: 'Cannot change from current status to requested status.',
        DEPOSIT_ALREADY_PROCESSED: 'Deposit has already been approved or rejected.',
        MISSING_REJECTION_REASON: 'Rejection reason is required when rejecting a deposit.',
        INSUFFICIENT_BALANCE: 'Insufficient balance for this deposit.',
        UPDATE_FAILED: 'Failed to update deposit. Please try again.',
        INVALID_DATE_RANGE: 'Invalid date range provided.',
        INVALID_PARAMETER: 'Invalid parameter provided.',
        INTERNAL_ERROR: 'An unexpected error occurred. Please try again.',
    };

    return errorMap[errorCode] || errorMessage || 'An unexpected error occurred.';
}

// ============ API FUNCTIONS ============

/**
 * Fetch deposits with filtering and pagination
 * GET /payment/deposits
 */
export async function fetchDeposits(params: FetchDepositsParams = {}): Promise<DepositsResponse> {
    const {
        page = 1,
        page_size = 20,
        sort_by = 'created_at',
        sort_order = 'desc',
        ...restParams
    } = params;

    const queryParams = new URLSearchParams({
        page: page.toString(),
        page_size: page_size.toString(),
        sort_by,
        sort_order,
    });

    // Add optional parameters
    const paramKeys: (keyof typeof restParams)[] = [
        'status',
        'user_id',
        'affiliate_code',
        'gateway_id',
        'currency',
        'deposit_type',
        'search',
        'search_username',
        'search_user_id',
        'search_reference',
        'search_device_id',
        'search_ip',
        'search_affiliate',
        'search_approved_by',
        'search_bank_account',
    ];

    paramKeys.forEach((key) => {
        const value = restParams[key];
        if (value !== undefined && value !== null && value !== '') {
            queryParams.append(key, String(value));
        }
    });

    // Handle special parameters
    if (restParams.checking !== undefined) {
        queryParams.append('checking', restParams.checking.toString());
    }
    if (restParams.date_from) {
        queryParams.append('date_from', restParams.date_from.toString());
    }
    if (restParams.date_to) {
        queryParams.append('date_to', restParams.date_to.toString());
    }

    const res = await fetch(`${PAYMENT_API_BASE_URL}/payment/deposits?${queryParams.toString()}`, {
        method: 'GET',
        headers: getAuthHeaders(),
    });

    if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(getUserFriendlyError(error.error_code, error.message));
    }

    return res.json();
}

/**
 * Get detailed deposit information
 * GET /payment/deposits/{depositId}
 */
export async function getDeposit(depositId: string): Promise<DetailedDeposit> {
    const res = await fetch(`${PAYMENT_API_BASE_URL}/payment/deposits/${depositId}`, {
        method: 'GET',
        headers: getAuthHeaders(),
    });

    if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(getUserFriendlyError(error.error_code, error.message));
    }

    return res.json();
}

/**
 * Create a manual admin-initiated deposit
 * POST /payment/admin/deposits
 */
export async function createDeposit(
    depositData: CreateDepositParams,
): Promise<CreateDepositResponse> {
    const headers = getAuthHeaders();
    headers['X-Idempotency-Key'] = generateIdempotencyKey('create-deposit', depositData.user_id);

    const res = await fetch(`${PAYMENT_API_BASE_URL}/payment/admin/deposits`, {
        method: 'POST',
        headers,
        body: JSON.stringify(depositData),
    });

    if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(getUserFriendlyError(error.error_code, error.message));
    }

    return res.json();
}

/**
 * Update deposit status, checking flag, or notes
 * PATCH /payment/deposits/{depositId}
 */
export async function updateDeposit(
    depositId: string,
    updates: UpdateDepositParams,
): Promise<UpdateDepositResponse> {
    const headers = getAuthHeaders();
    headers['X-Idempotency-Key'] = generateIdempotencyKey('update-deposit', depositId);

    const res = await fetch(`${PAYMENT_API_BASE_URL}/payment/deposits/${depositId}`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify(updates),
    });

    if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(getUserFriendlyError(error.error_code, error.message));
    }

    return res.json();
}
