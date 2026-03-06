import { PAYMENT_API_BASE_URL } from '@/lib/config';
import { getAccessToken, getTenantId } from '@/utils/authStorage';
import {
    Withdrawal,
    DetailedWithdrawal,
    WithdrawalsResponse,
    CreateWithdrawalParams,
    CreateWithdrawalResponse,
    UpdateWithdrawalParams,
    UpdateWithdrawalResponse,
    FetchWithdrawalsParams,
} from '@/types/paymentTypes';

// Re-export types for convenience
export type {
    Withdrawal,
    DetailedWithdrawal,
    WithdrawalsResponse,
    CreateWithdrawalParams,
    CreateWithdrawalResponse,
    UpdateWithdrawalParams,
    UpdateWithdrawalResponse,
    FetchWithdrawalsParams,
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
        USER_INACTIVE: 'User account is inactive and cannot withdraw funds.',
        INSUFFICIENT_BALANCE: 'User has insufficient balance for this withdrawal.',
        CURRENCY_MISMATCH: "Currency does not match user's wallet currency.",
        DUPLICATE_REFERENCE: 'Reference number already exists. Please try again.',
        INVALID_AMOUNT: 'Amount must be greater than 0.',
        WITHDRAWAL_LIMIT_EXCEEDED: "Withdrawal amount exceeds user's daily limit.",
        WALLET_SERVICE_ERROR: 'Failed to process wallet transaction. Please try again.',
        WITHDRAWAL_NOT_FOUND: 'Withdrawal not found. Please refresh and try again.',
        INVALID_STATUS_TRANSITION: 'Cannot change from current status to requested status.',
        WITHDRAWAL_ALREADY_PROCESSED: 'Withdrawal has already been completed or rejected.',
        MISSING_REJECTION_REASON: 'Rejection reason is required when rejecting a withdrawal.',
        MISSING_TRANSACTION_REFERENCE:
            'Transaction reference is required when completing a withdrawal.',
        MISSING_MERCHANT_ACCOUNT: 'Merchant account ID is required when approving a withdrawal.',
        INSUFFICIENT_MERCHANT_BALANCE:
            'Merchant account has insufficient balance for this withdrawal.',
        UPDATE_FAILED: 'Failed to update withdrawal. Please try again.',
        INVALID_DATE_RANGE: 'Invalid date range provided.',
        INVALID_PARAMETER: 'Invalid parameter provided.',
        INTERNAL_ERROR: 'An unexpected error occurred. Please try again.',
    };

    return errorMap[errorCode] || errorMessage || 'An unexpected error occurred.';
}

// ============ API FUNCTIONS ============

/**
 * Fetch withdrawals with filtering and pagination
 * GET /payment/withdrawals
 */
export async function fetchWithdrawals(
    params: FetchWithdrawalsParams = {},
): Promise<WithdrawalsResponse> {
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
        'currency',
        'reference_number',
        'search',
        'search_username',
        'search_user_id',
        'search_reference',
        'search_device_id',
        'search_ip',
        'search_affiliate',
        'search_approved_by',
        'search_bank_account',
        'search_risk_flags',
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

    const res = await fetch(
        `${PAYMENT_API_BASE_URL}/payment/withdrawals?${queryParams.toString()}`,
        {
            method: 'GET',
            headers: getAuthHeaders(),
        },
    );

    if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(getUserFriendlyError(error.error_code, error.message));
    }

    return res.json();
}

/**
 * Get detailed withdrawal information
 * GET /payment/withdrawals/{withdrawalId}
 */
export async function getWithdrawal(withdrawalId: string): Promise<DetailedWithdrawal> {
    const res = await fetch(`${PAYMENT_API_BASE_URL}/payment/withdrawals/${withdrawalId}`, {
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
 * Create a manual admin-initiated withdrawal
 * POST /payment/admin/withdrawals
 */
export async function createWithdrawal(
    withdrawalData: CreateWithdrawalParams,
): Promise<CreateWithdrawalResponse> {
    const headers = getAuthHeaders();
    headers['X-Idempotency-Key'] = generateIdempotencyKey(
        'create-withdrawal',
        withdrawalData.user_id,
    );

    const res = await fetch(`${PAYMENT_API_BASE_URL}/payment/admin/withdrawals`, {
        method: 'POST',
        headers,
        body: JSON.stringify(withdrawalData),
    });

    if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(getUserFriendlyError(error.error_code, error.message));
    }

    return res.json();
}

/**
 * Update withdrawal status, checking flag, or notes
 * PATCH /payment/withdrawals/{withdrawalId}
 */
export async function updateWithdrawal(
    withdrawalId: string,
    updates: UpdateWithdrawalParams,
): Promise<UpdateWithdrawalResponse> {
    const headers = getAuthHeaders();
    headers['X-Idempotency-Key'] = generateIdempotencyKey('update-withdrawal', withdrawalId);

    const res = await fetch(`${PAYMENT_API_BASE_URL}/payment/withdrawals/${withdrawalId}`, {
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
