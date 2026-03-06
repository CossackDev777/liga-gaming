import { PAYMENT_API_BASE_URL } from '@/lib/config';
import { getAccessToken, getTenantId } from '@/utils/authStorage';
import {
    PaymentGateway,
    PaymentGatewayDetail,
    GatewaysResponse,
    FetchGatewaysParams,
    CreateGatewayParams,
    CreateGatewayResponse,
    UpdateGatewayParams,
    UpdateGatewayResponse,
} from '@/types/paymentTypes';

// Re-export types for convenience
export type {
    PaymentGateway,
    PaymentGatewayDetail,
    GatewaysResponse,
    FetchGatewaysParams,
    CreateGatewayParams,
    UpdateGatewayParams,
};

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

/**
 * Handle API errors consistently
 */
const handleApiError = async (response: Response, defaultMessage: string): Promise<never> => {
    let errorMessage = `HTTP ${response.status}: ${response.statusText}`;

    try {
        const contentType = response.headers.get('content-type');
        if (contentType?.includes('application/json')) {
            const errorBody = await response.json();
            console.error('[Payment API] Error Response:', errorBody);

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
        console.error('[Payment API] Could not parse error response:', parseError);
    }

    throw new Error(errorMessage || defaultMessage);
};

// ============ API FUNCTIONS ============

/**
 * Fetch all payment gateways with optional filtering
 * GET /payment/gateways
 */
export async function fetchGateways(params: FetchGatewaysParams = {}): Promise<GatewaysResponse> {
    const { page = 1, page_size = 20, status, provider, currency, type, search } = params;

    const queryParams = new URLSearchParams({
        page: page.toString(),
        page_size: page_size.toString(),
    });

    if (status) queryParams.append('status', status);
    if (provider) queryParams.append('provider', provider);
    if (currency) queryParams.append('currency', currency);
    if (type) queryParams.append('type', type);
    if (search && search.length >= 3) queryParams.append('search', search);

    const response = await fetch(
        `${PAYMENT_API_BASE_URL}/payment/gateways?${queryParams.toString()}`,
        {
            method: 'GET',
            headers: getHeaders(),
            cache: 'no-store',
        },
    );

    if (!response.ok) {
        await handleApiError(response, 'Failed to fetch payment gateways');
    }

    return response.json();
}

/**
 * Create a new payment gateway
 * POST /payment/gateways
 */
export async function createGateway(data: CreateGatewayParams): Promise<CreateGatewayResponse> {
    const response = await fetch(`${PAYMENT_API_BASE_URL}/payment/gateways`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(data),
        cache: 'no-store',
    });

    if (!response.ok) {
        await handleApiError(response, 'Failed to create payment gateway');
    }

    return response.json();
}

/**
 * Update an existing payment gateway
 * PATCH /payment/gateways/:gatewayId
 */
export async function updateGateway(
    gatewayId: string,
    data: UpdateGatewayParams,
): Promise<UpdateGatewayResponse> {
    const response = await fetch(`${PAYMENT_API_BASE_URL}/payment/gateways/${gatewayId}`, {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify(data),
        cache: 'no-store',
    });

    if (!response.ok) {
        await handleApiError(response, 'Failed to update payment gateway');
    }

    return response.json();
}
