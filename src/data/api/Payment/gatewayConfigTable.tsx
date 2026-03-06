import { PAYMENT_API_BASE_URL } from '@/lib/config';
import { getAccessToken, getTenantId } from '@/utils/authStorage';
import {
    GatewayWithConfig,
    ConfigureGatewayParams,
    PaymentGatewayDetail,
} from '@/types/paymentTypes';

// Re-export types for convenience
export type { GatewayWithConfig, ConfigureGatewayParams };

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

// ============ TYPES ============

export interface FetchGatewayConfigsParams {
    page?: number;
    page_size?: number;
    status?: 'configured' | 'not_configured' | 'all';
    currency?: string;
    search?: string;
}

export interface GatewayConfigsResponse {
    gateway_configs: GatewayWithConfig[];
    page: number;
    page_size: number;
    total_count: number;
    total_pages: number;
    timestamp: number;
    request_id: string;
}

export interface ConfigureGatewayResponse {
    message: string;
    timestamp: number;
    request_id: string;
}

// ============ API FUNCTIONS ============

/**
 * Get gateway details including configuration
 * Uses GET /payment/gateways with search to find specific gateway
 */
export async function fetchGatewayDetails(gatewayId: string): Promise<PaymentGatewayDetail | null> {
    const response = await fetch(`${PAYMENT_API_BASE_URL}/payment/gateways?page=1&page_size=100`, {
        method: 'GET',
        headers: getHeaders(),
        cache: 'no-store',
    });

    if (!response.ok) {
        await handleApiError(response, 'Failed to fetch gateways');
    }

    const data = await response.json();
    const gateway = data.gateways?.find((g: PaymentGatewayDetail) => g.gateway_id === gatewayId);

    return gateway || null;
}

/**
 * List gateway configurations for current tenant
 * GET /payment/gateway-configs
 */
export async function fetchGatewayConfigs(
    params: FetchGatewayConfigsParams = {},
): Promise<GatewayConfigsResponse> {
    const { page = 1, page_size = 20, status, currency, search } = params;

    const queryParams = new URLSearchParams({
        page: page.toString(),
        page_size: page_size.toString(),
    });

    if (status) queryParams.append('status', status);
    if (currency) queryParams.append('currency', currency);
    if (search && search.length >= 3) queryParams.append('search', search);

    const response = await fetch(
        `${PAYMENT_API_BASE_URL}/payment/gateway-configs?${queryParams.toString()}`,
        {
            method: 'GET',
            headers: getHeaders(),
            cache: 'no-store',
        },
    );

    if (!response.ok) {
        await handleApiError(response, 'Failed to fetch gateway configurations');
    }

    return response.json();
}

/**
 * Configure gateway for current tenant
 * PUT /payment/gateways/{gatewayId}/configure
 */
export async function configureGateway(
    gatewayId: string,
    data: ConfigureGatewayParams,
): Promise<ConfigureGatewayResponse> {
    const response = await fetch(
        `${PAYMENT_API_BASE_URL}/payment/gateways/${gatewayId}/configure`,
        {
            method: 'PUT',
            headers: getHeaders(),
            body: JSON.stringify(data),
            cache: 'no-store',
        },
    );

    if (!response.ok) {
        await handleApiError(response, 'Failed to configure gateway');
    }

    return response.json();
}
