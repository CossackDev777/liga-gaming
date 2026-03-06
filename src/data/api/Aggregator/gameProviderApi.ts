import {
    GameProvider,
    ListGameProvidersResponse,
    ListGameProvidersParams,
    CreateGameProviderRequest,
    UpdateGameProviderRequest,
    HealthDashboardItem,
    GetHealthHistoryResponse,
    TestConnectionRequest,
    TestConnectionResponse,
    MasterGameProvider,
    GameProviderInitResponse,
} from '@/types/gameProviderTypes';
import { getAccessToken } from '@/utils/authStorage';

// ============================================================================
// MOCK DATA MODE - Set to false when API is ready
// ============================================================================
const USE_MOCK_DATA = false;

import {
    getMockGameProviders,
    gameProvidersMockData,
    delay,
} from '@/data/mock/Aggregator/gameProviderMockData';
// ============================================================================

// Base URL - uses existing environment variable
const AGGREGATOR_SERVICE_URL = process.env.NEXT_PUBLIC_AGGREGATOR_API_BASE_URL || '/api/aggregator';

// Helper function to get auth headers
const getHeaders = (): HeadersInit => {
    const token = getAccessToken();
    return {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
};

// Helper function to handle API responses
const handleResponse = async <T>(response: Response): Promise<T> => {
    if (!response.ok) {
        const error = await response.json().catch(() => ({ message: 'An error occurred' }));
        throw new Error(error.message || `HTTP error! status: ${response.status}`);
    }
    return response.json();
};

// Helper to build query string
const buildQueryString = (params: Record<string, unknown>): string => {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
            searchParams.append(key, String(value));
        }
    });
    const queryString = searchParams.toString();
    return queryString ? `?${queryString}` : '';
};

/**
 * List all game providers with filtering and pagination
 * GET /game-providers
 */
export const fetchGameProviders = async (
    params: ListGameProvidersParams = {},
): Promise<ListGameProvidersResponse> => {
    if (USE_MOCK_DATA) {
        return getMockGameProviders({
            page: params.page,
            limit: params.limit,
            search: params.search,
            status: params.status,
        });
    } else {
        // Note: Backend may use different param names (e.g., page_size instead of limit)
        // Adjust these based on actual API documentation
        const queryString = buildQueryString({
            page: params.page || 1,
            page_size: params.limit || 10, // Changed from 'limit' to 'page_size'
            search: params.search,
            status: params.status,
        });

        const response = await fetch(`${AGGREGATOR_SERVICE_URL}/game-providers${queryString}`, {
            method: 'GET',
            headers: getHeaders(),
        });

        return handleResponse<ListGameProvidersResponse>(response);
    }
};

/**
 * Get game provider details by ID
 * GET /game-providers/:providerId
 */
export const fetchGameProviderById = async (providerId: string): Promise<GameProvider> => {
    if (USE_MOCK_DATA) {
        await delay(300);
        const provider = gameProvidersMockData.find((p) => p.id === providerId);
        if (!provider) {
            throw new Error('Provider not found');
        }
        return provider;
    } else {
        const response = await fetch(`${AGGREGATOR_SERVICE_URL}/game-providers/${providerId}`, {
            method: 'GET',
            headers: getHeaders(),
        });

        return handleResponse<GameProvider>(response);
    }
};

/**
 * Create a new game provider
 * POST /game-providers
 */
export const createGameProvider = async (
    data: CreateGameProviderRequest,
): Promise<GameProvider> => {
    if (USE_MOCK_DATA) {
        await delay(500);
        const newProvider: GameProvider = {
            id: `${Date.now()}`,
            name: data.provider_name,
            code: data.provider_name.toUpperCase().replace(/\s/g, ''),
            provider_name: data.provider_name,
            aggregator_id: data.aggregator_id,
            aggregator_name: data.aggregator_id ? 'Mock Aggregator' : undefined,
            is_using_aggregator: !!data.aggregator_id,
            configuration_mode: 'GLOBAL',
            status: data.is_active ? 'ACTIVE' : 'INACTIVE',
            is_active: data.is_active,
            created_by: 'Current User',
            created_at: new Date().toISOString().replace('T', ' ').substring(0, 16),
            updated_by: 'Current User',
            updated_at: new Date().toISOString().replace('T', ' ').substring(0, 16),
        };
        return newProvider;
    } else {
        const response = await fetch(`${AGGREGATOR_SERVICE_URL}/game-providers`, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify(data),
        });

        return handleResponse<GameProvider>(response);
    }
};

/**
 * Update a game provider
 * PUT /game-providers/:providerId
 */
export const updateGameProvider = async (
    providerId: string,
    data: UpdateGameProviderRequest,
): Promise<GameProvider> => {
    if (USE_MOCK_DATA) {
        await delay(500);
        const provider = gameProvidersMockData.find((p) => p.id === providerId);
        if (!provider) {
            throw new Error('Provider not found');
        }
        return {
            ...provider,
            ...data,
            updated_at: new Date().toISOString().replace('T', ' ').substring(0, 16),
        } as GameProvider;
    } else {
        const response = await fetch(`${AGGREGATOR_SERVICE_URL}/game-providers/${providerId}`, {
            method: 'PUT',
            headers: getHeaders(),
            body: JSON.stringify(data),
        });

        return handleResponse<GameProvider>(response);
    }
};

/**
 * Delete a game provider
 * DELETE /game-providers/:providerId
 */
export const deleteGameProvider = async (providerId: string): Promise<void> => {
    if (USE_MOCK_DATA) {
        await delay(300);
        const provider = gameProvidersMockData.find((p) => p.id === providerId);
        if (!provider) {
            throw new Error('Provider not found');
        }
        return;
    } else {
        const response = await fetch(`${AGGREGATOR_SERVICE_URL}/game-providers/${providerId}`, {
            method: 'DELETE',
            headers: getHeaders(),
        });

        if (!response.ok) {
            const error = await response
                .json()
                .catch(() => ({ message: 'Failed to delete provider' }));
            throw new Error(error.message);
        }
    }
};

/**
 * Test connection to a game provider
 * POST /game-providers/test-connection
 */
export const testProviderConnection = async (
    data: TestConnectionRequest,
): Promise<TestConnectionResponse> => {
    if (USE_MOCK_DATA) {
        await delay(1000);
        return {
            success: true,
            message: 'Connection successful',
            response_time_ms: 150,
        };
    } else {
        const response = await fetch(`${AGGREGATOR_SERVICE_URL}/game-providers/test-connection`, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify(data),
        });

        return handleResponse<TestConnectionResponse>(response);
    }
};

/**
 * Get health dashboard for all providers
 * GET /game-providers/health
 */
export const fetchHealthDashboard = async (
    period: string = '24h',
): Promise<HealthDashboardItem[]> => {
    if (USE_MOCK_DATA) {
        await delay(400);
        return gameProvidersMockData.map((p) => ({
            provider_id: p.id,
            provider_name: p.provider_name,
            status: p.status === 'ACTIVE' ? 'HEALTHY' : 'UNKNOWN',
            last_check: new Date().toISOString(),
            response_time_ms: Math.floor(Math.random() * 200) + 50,
            uptime_percentage: p.status === 'ACTIVE' ? 99.9 : 0,
        }));
    } else {
        const response = await fetch(
            `${AGGREGATOR_SERVICE_URL}/game-providers/health?period=${period}`,
            {
                method: 'GET',
                headers: getHeaders(),
            },
        );

        return handleResponse<HealthDashboardItem[]>(response);
    }
};

/**
 * Trigger manual health check for a provider
 * POST /game-providers/:providerId/check-health
 */
export const triggerHealthCheck = async (
    providerId: string,
): Promise<{ status: string; message: string }> => {
    if (USE_MOCK_DATA) {
        await delay(800);
        return {
            status: 'success',
            message: 'Health check triggered successfully',
        };
    } else {
        const response = await fetch(
            `${AGGREGATOR_SERVICE_URL}/game-providers/${providerId}/check-health`,
            {
                method: 'POST',
                headers: getHeaders(),
            },
        );

        return handleResponse<{ status: string; message: string }>(response);
    }
};

/**
 * Get health history for a provider
 * GET /game-providers/:providerId/health-history
 */
export const fetchHealthHistory = async (
    providerId: string,
    startDate?: string,
    endDate?: string,
): Promise<GetHealthHistoryResponse> => {
    if (USE_MOCK_DATA) {
        await delay(400);
        return {
            data: [
                {
                    id: '1',
                    provider_id: providerId,
                    status: 'HEALTHY',
                    response_time_ms: 120,
                    checked_at: '2025-06-26 20:00',
                },
                {
                    id: '2',
                    provider_id: providerId,
                    status: 'HEALTHY',
                    response_time_ms: 145,
                    checked_at: '2025-06-26 19:00',
                },
                {
                    id: '3',
                    provider_id: providerId,
                    status: 'DEGRADED',
                    response_time_ms: 450,
                    checked_at: '2025-06-26 18:00',
                },
            ],
            provider_id: providerId,
            period: '24h',
        };
    } else {
        const queryString = buildQueryString({ startDate, endDate });

        const response = await fetch(
            `${AGGREGATOR_SERVICE_URL}/game-providers/${providerId}/health-history${queryString}`,
            {
                method: 'GET',
                headers: getHeaders(),
            },
        );

        return handleResponse<GetHealthHistoryResponse>(response);
    }
};

/**
 * Get master list of available game providers
 * GET /master/game-providers
 */
export const fetchMasterGameProviders = async (): Promise<MasterGameProvider[]> => {
    if (USE_MOCK_DATA) {
        await delay(300);
        return [
            { id: '1', name: 'V PLUS', code: 'VPLUS' },
            { id: '2', name: 'Evolution Gaming', code: 'EVO' },
            { id: '3', name: 'Pragmatic Play', code: 'PRAGMATIC' },
            { id: '4', name: 'NetEnt', code: 'NETENT' },
            { id: '5', name: 'Microgaming', code: 'MICRO' },
        ];
    } else {
        const response = await fetch(`${AGGREGATOR_SERVICE_URL}/master/game-providers`, {
            method: 'GET',
            headers: getHeaders(),
        });

        return handleResponse<MasterGameProvider[]>(response);
    }
};

/**
 * Get init data for add/edit game provider form
 * GET /game-providers/init
 */
export const fetchGameProviderInit = async (): Promise<GameProviderInitResponse> => {
    if (USE_MOCK_DATA) {
        await delay(300);
        return {
            aggregators: [
                { value: 'seamless', label: 'Seamless Aggregator' },
                { value: 'amb', label: 'AMB Aggregator' },
            ],
            game_providers: [
                { value: 'PGSOFT', label: 'PG Soft', aggregator_id: 'seamless' },
                { value: 'PRAGMATIC', label: 'Pragmatic Play', aggregator_id: 'seamless' },
                { value: 'EVO', label: 'Evolution Gaming', aggregator_id: 'seamless' },
                { value: 'VPLUS', label: 'V PLUS', aggregator_id: 'amb' },
                { value: 'NETENT', label: 'NetEnt', aggregator_id: 'amb' },
            ],
            credentials: [
                {
                    id: 'cred-uuid-1',
                    aggregator_id: 'seamless',
                    currency: 'USD',
                    api_key: null,
                    api_secret: null,
                    api_endpoint: 'https://api.seamless.com/v1',
                    status: 'PENDING',
                },
                {
                    id: 'cred-uuid-2',
                    aggregator_id: 'seamless',
                    currency: 'EUR',
                    api_key: null,
                    api_secret: null,
                    api_endpoint: 'https://api.seamless.com/v1',
                    status: 'PENDING',
                },
                {
                    id: 'cred-uuid-3',
                    aggregator_id: 'seamless',
                    currency: 'IDR',
                    api_key: null,
                    api_secret: null,
                    api_endpoint: 'https://api.seamless.com/v1',
                    status: 'PENDING',
                },
                {
                    id: 'cred-uuid-4',
                    aggregator_id: 'amb',
                    currency: 'USD',
                    api_key: null,
                    api_secret: null,
                    api_endpoint: 'https://api.amb.com/v1',
                    status: 'PENDING',
                },
                {
                    id: 'cred-uuid-5',
                    aggregator_id: 'amb',
                    currency: 'THB',
                    api_key: null,
                    api_secret: null,
                    api_endpoint: 'https://api.amb.com/v1',
                    status: 'PENDING',
                },
            ],
        };
    } else {
        const response = await fetch(`${AGGREGATOR_SERVICE_URL}/game-providers/init`, {
            method: 'GET',
            headers: getHeaders(),
        });

        return handleResponse<GameProviderInitResponse>(response);
    }
};

// Re-export types for convenience
export type {
    GameProvider,
    ListGameProvidersResponse,
    ListGameProvidersParams,
    CreateGameProviderRequest,
    UpdateGameProviderRequest,
    HealthDashboardItem,
    GetHealthHistoryResponse,
    TestConnectionRequest,
    TestConnectionResponse,
    MasterGameProvider,
    GameProviderInitResponse,
};
