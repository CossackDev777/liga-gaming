import { PAYMENT_API_BASE_URL } from '@/lib/config';
import { getAccessToken, getTenantId, getStoredUser } from '@/utils/authStorage';

// ============ TYPES ============

export interface AuditLogEntry {
    audit_id: string;
    username: string;
    occurred_at: number;
    action_type: string;
    before: Record<string, unknown>;
    after: Record<string, unknown>;
    ip_address: string;
    device_id: string;
    device_name: string;
    browser_fingerprint: string;
    system_reason: string;
    admin_remark: string;
}

export interface AuditLogsResponse {
    auditLogs: AuditLogEntry[];
    page: number;
    page_size: number;
    total_count: number;
    total_pages: number;
    timestamp: number;
    request_id?: string;
}

export interface UpdateRemarkParams {
    admin_remark: string;
}

export interface UpdateRemarkResponse {
    audit_id: string;
    admin_remark: string;
    updated_by: string;
    updated_at: number;
    timestamp: number;
    request_id: string;
}

export interface FetchPaymentLogsParams {
    tenantId?: string;
    action_type?: string;
    resource_type?: string;
    resource_id?: string;
    user_id?: string;
    date_from?: number;
    date_to?: number;
    ip_address?: string;
    page?: number;
    page_size?: number;
    sort_by?: string;
    sort_order?: string;
}

// ============ HELPERS ============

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
    // Try getStoredUser first (has actual user UUID), fallback to token's sub claim
    const storedUser = getStoredUser();
    const userId = storedUser?.id || getUserIdFromToken();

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
            console.error('[Payment Logs API] Error Response:', errorBody);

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
                INSUFFICIENT_PERMISSIONS: 'You do not have permission to view audit logs.',
                INVALID_DATE_RANGE:
                    'Invalid date range specified. Date range cannot exceed 90 days.',
                UNAUTHORIZED: 'You are not authorized to view audit logs.',
                FORBIDDEN: 'Access denied. Insufficient permissions.',
                AUDIT_NOT_FOUND: 'Audit entry not found. Please refresh and try again.',
                REMARK_TOO_LONG: 'Remark exceeds maximum length of 1000 characters.',
                INTERNAL_ERROR: 'An internal error occurred. Please try again later.',
            };

            if (errorBody.error_code && userFriendlyErrors[errorBody.error_code]) {
                errorMessage = userFriendlyErrors[errorBody.error_code];
            }
        }
    } catch {
        // If parsing fails, use the default message
    }

    throw new Error(errorMessage || defaultMessage);
};

// ============ API FUNCTIONS ============

/**
 * Fetch payment audit logs
 * GET /payment/audit-logs
 */
export async function fetchPaymentLogs({
    action_type,
    resource_type,
    resource_id,
    user_id,
    date_from,
    date_to,
    ip_address,
    page = 1,
    page_size = 20,
    sort_by = 'occurred_at',
    sort_order = 'desc',
}: FetchPaymentLogsParams): Promise<AuditLogsResponse> {
    const params = new URLSearchParams({
        page: page.toString(),
        page_size: page_size.toString(),
    });

    if (action_type) params.append('action_type', action_type);
    if (resource_type) params.append('resource_type', resource_type);
    if (resource_id) params.append('resource_id', resource_id);
    if (user_id) params.append('user_id', user_id);
    if (date_from) params.append('date_from', date_from.toString());
    if (date_to) params.append('date_to', date_to.toString());
    if (ip_address) params.append('ip_address', ip_address);
    if (sort_by) params.append('sort_by', sort_by);
    if (sort_order) params.append('sort_order', sort_order);

    const response = await fetch(
        `${PAYMENT_API_BASE_URL}/payment/audit-logs?${params.toString()}`,
        {
            method: 'GET',
            headers: getHeaders(),
            cache: 'no-store',
        },
    );

    if (!response.ok) {
        // Provide clearer error for 500 errors
        if (response.status === 500) {
            throw new Error(
                'Payment Audit Logs API returned a server error. Please contact backend team.',
            );
        }
        await handleApiError(response, 'Failed to fetch payment logs');
    }

    return response.json();
}

/**
 * Update audit log admin remark
 * POST /payment/audit-logs/{auditId}/remark
 */
export async function updateAuditRemark(
    tenantId: string,
    auditId: string,
    remarkData: UpdateRemarkParams,
): Promise<UpdateRemarkResponse> {
    const token = getAccessToken();
    const userId = getUserIdFromToken();

    console.log('[Payment Logs API] Updating remark for audit:', auditId);
    console.log('[Payment Logs API] Remark data:', remarkData);

    const response = await fetch(`${PAYMENT_API_BASE_URL}/payment/audit-logs/${auditId}/remark`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            ...(token && { Authorization: `Bearer ${token}` }),
            'X-Tenant-ID': tenantId,
            ...(userId && { 'X-Admin-User-ID': userId }),
            'X-Request-ID': `req-${Date.now()}`,
            'X-Idempotency-Key': `remark-${auditId}-${Date.now()}`,
        },
        body: JSON.stringify(remarkData),
    });

    if (!response.ok) {
        await handleApiError(response, 'Failed to update audit remark');
    }

    const data = await response.json();
    console.log('[Payment Logs API] Remark updated:', data);

    return data;
}

/**
 * Get available action types for filtering
 * Returns the enum values from the API spec
 */
export function getActionTypeOptions(): { value: string; label: string }[] {
    return [
        { value: 'GATEWAY_CONFIG_CHANGE', label: 'Gateway Config Change' },
        { value: 'MANUAL_APPROVAL', label: 'Manual Approval' },
        { value: 'DISPUTE_RESOLUTION', label: 'Dispute Resolution' },
        { value: 'PAYMENT_REFUND', label: 'Payment Refund' },
        { value: 'ACCOUNT_STATUS_CHANGE', label: 'Account Status Change' },
        { value: 'RATE_OVERRIDE', label: 'Rate Override' },
    ];
}

/**
 * Get available resource types for filtering
 * Returns the enum values from the API spec
 */
export function getResourceTypeOptions(): { value: string; label: string }[] {
    return [
        { value: 'TRANSACTION', label: 'Transaction' },
        { value: 'PAYMENT_METHOD', label: 'Payment Method' },
        { value: 'GATEWAY_CONFIG', label: 'Gateway Config' },
        { value: 'BANK_ACCOUNT', label: 'Bank Account' },
        { value: 'DISPUTE', label: 'Dispute' },
    ];
}
