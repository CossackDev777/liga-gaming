import { AGGREGATOR_API_BASE_URL } from '@/lib/config';
import { getAccessToken, getTenantId } from '@/utils/authStorage';
import {
    GameCategory,
    GameProvider,
    GameProviderInitResponse,
    GameListResponse,
    ActiveCategory,
    ProviderCredential,
    CreateGameProviderRequest,
    UpdateCategoryConfigRequest,
    UpdateProviderConfigRequest,
    UpdateGameConfigRequest,
    UpdateCredentialsRequest,
    GetGamesParams,
    ApiSuccessResponse,
    ApiErrorResponse,
    Game,
} from '@/types/aggregatorTypes';

// Re-export types for convenience
export type {
    GameCategory,
    GameProvider,
    GameProviderInitResponse,
    GameListResponse,
    ActiveCategory,
    ProviderCredential,
    Game,
};

// Featured position options for dropdowns
export const featuredPositionOptions = [
    { value: 'none', label: 'None' },
    { value: 'TOP_1', label: 'Top 1' },
    { value: 'TOP_2', label: 'Top 2' },
    { value: 'TOP_3', label: 'Top 3' },
];

// ============ HELPER ============

const getHeaders = () => {
    const token = getAccessToken();
    const tenantId = getTenantId();

    return {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...(tenantId && { 'X-Tenant-ID': tenantId }),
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
            console.error('[API] Error Response:', errorBody);

            // Handle nested message format: { message: { error, message } }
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
        console.error('[API] Could not parse error response:', parseError);
    }

    throw new Error(errorMessage || defaultMessage);
};

/**
 * Handle API errors for functions that return ApiSuccessResponse | ApiErrorResponse
 */
const handleApiErrorSoft = async (response: Response): Promise<ApiErrorResponse> => {
    try {
        const errorBody = await response.json();
        console.error('[API] Error Response:', errorBody);

        // Handle nested message format
        if (errorBody.message && typeof errorBody.message === 'object') {
            return {
                success: false,
                errors: [errorBody.message.message || errorBody.message.error],
            };
        }

        return {
            success: false,
            errors: [errorBody.message || errorBody.error || `HTTP ${response.status}`],
        };
    } catch {
        return {
            success: false,
            errors: [`HTTP ${response.status}: ${response.statusText}`],
        };
    }
};

// ============ API FUNCTIONS ============

/**
 * Step 1: Get initialization options for creating a game provider
 * GET /game-providers/init
 */
export const fetchGameProviderInit = async (): Promise<GameProviderInitResponse> => {
    const response = await fetch(`${AGGREGATOR_API_BASE_URL}/game-providers/init`, {
        method: 'GET',
        headers: getHeaders(),
        cache: 'no-store',
    });

    if (!response.ok) {
        await handleApiError(response, 'Failed to fetch game provider init options');
    }

    return response.json();
};

/**
 * Step 2: Create a new game provider
 * POST /game-providers
 */
export const createGameProvider = async (
    data: CreateGameProviderRequest,
): Promise<ApiSuccessResponse> => {
    const response = await fetch(`${AGGREGATOR_API_BASE_URL}/game-providers`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(data),
        cache: 'no-store',
    });

    if (!response.ok) {
        await handleApiError(response, 'Failed to create game provider');
    }

    return { success: true };
};

/**
 * Step 3: Fetch all game category configs for the tenant
 * GET /aggregator/tenant-configs/categories
 */
export const fetchGameCategories = async (): Promise<GameCategory[]> => {
    const response = await fetch(
        `${AGGREGATOR_API_BASE_URL}/aggregator/tenant-configs/categories`,
        {
            method: 'GET',
            headers: getHeaders(),
            cache: 'no-store',
        },
    );

    if (!response.ok) {
        await handleApiError(response, 'Failed to fetch game categories');
    }

    const data = await response.json();
    // Handle different response formats
    return Array.isArray(data) ? data : data.categories || data.data || [];
};

/**
 * Step 4: Bulk update/activate game categories
 * PUT /aggregator/tenant-configs/categories/bulk
 */
export const saveGameCategoriesConfig = async (
    categories: UpdateCategoryConfigRequest[],
): Promise<ApiSuccessResponse | ApiErrorResponse> => {
    // Client-side validation for featured positions
    const errors: string[] = [];
    const activeCategories = categories.filter((c) => c.is_active);
    const top1 = activeCategories.filter((c) => c.selected_level === 'TOP_1');
    const top2 = activeCategories.filter((c) => c.selected_level === 'TOP_2');
    const top3 = activeCategories.filter((c) => c.selected_level === 'TOP_3');

    if (top1.length > 1) errors.push('Multiple categories cannot have Top 1 position');
    if (top2.length > 1) errors.push('Multiple categories cannot have Top 2 position');
    if (top3.length > 1) errors.push('Multiple categories cannot have Top 3 position');

    if (errors.length > 0) {
        return { success: false, errors };
    }

    const response = await fetch(
        `${AGGREGATOR_API_BASE_URL}/aggregator/tenant-configs/categories/bulk`,
        {
            method: 'PUT',
            headers: getHeaders(),
            body: JSON.stringify({ categories }),
            cache: 'no-store',
        },
    );

    if (!response.ok) {
        return handleApiErrorSoft(response);
    }

    return { success: true };
};

/**
 * Step 5: Fetch all game provider configs for the tenant
 * GET /aggregator/tenant-configs/game-providers
 */
export const fetchGameProviders = async (): Promise<GameProvider[]> => {
    const response = await fetch(
        `${AGGREGATOR_API_BASE_URL}/aggregator/tenant-configs/game-providers`,
        {
            method: 'GET',
            headers: getHeaders(),
            cache: 'no-store',
        },
    );

    if (!response.ok) {
        await handleApiError(response, 'Failed to fetch game providers');
    }

    const data = await response.json();
    // Handle different response formats
    return Array.isArray(data) ? data : data.game_providers || data.providers || data.data || [];
};

/**
 * Step 6: Bulk update/activate game providers
 * PUT /aggregator/tenant-configs/game-providers/bulk
 */
export const saveGameProvidersConfig = async (
    providers: UpdateProviderConfigRequest[],
): Promise<ApiSuccessResponse | ApiErrorResponse> => {
    const response = await fetch(
        `${AGGREGATOR_API_BASE_URL}/aggregator/tenant-configs/game-providers/bulk`,
        {
            method: 'PUT',
            headers: getHeaders(),
            body: JSON.stringify({ game_providers: providers }),
            cache: 'no-store',
        },
    );

    if (!response.ok) {
        return handleApiErrorSoft(response);
    }

    return { success: true };
};

/**
 * Step 7: Get active categories (for dropdown in games tab)
 * GET /aggregator/active-categories
 */
export const fetchActiveCategories = async (): Promise<ActiveCategory[]> => {
    const response = await fetch(`${AGGREGATOR_API_BASE_URL}/aggregator/active-categories`, {
        method: 'GET',
        headers: getHeaders(),
        cache: 'no-store',
    });

    if (!response.ok) {
        await handleApiError(response, 'Failed to fetch active categories');
    }

    const data = await response.json();
    // Handle different response formats
    return Array.isArray(data) ? data : data.categories || data.data || [];
};

/**
 * Step 8: Fetch games by category
 * GET /aggregator/game/:category
 */
export const fetchGamesByCategory = async (
    categoryValue: string,
    params?: GetGamesParams,
): Promise<GameListResponse> => {
    const searchParams = new URLSearchParams();

    if (params?.page) searchParams.append('page', params.page.toString());
    if (params?.page_size) searchParams.append('page_size', params.page_size.toString());
    if (params?.supplier) searchParams.append('supplier', params.supplier);
    if (params?.sort_by) searchParams.append('sort_by', params.sort_by);
    if (params?.sort_order) searchParams.append('sort_order', params.sort_order);
    if (params?.is_active !== undefined) searchParams.append('is_active', String(params.is_active));

    const queryString = searchParams.toString();
    const url = `${AGGREGATOR_API_BASE_URL}/aggregator/game/${categoryValue}${queryString ? `?${queryString}` : ''}`;

    const response = await fetch(url, {
        method: 'GET',
        headers: getHeaders(),
        cache: 'no-store',
    });

    if (!response.ok) {
        await handleApiError(response, 'Failed to fetch games');
    }

    return response.json();
};

/**
 * Step 9: Update individual game configuration
 * PUT /aggregator/game/:provider_name/:game_name
 */
export const updateGameConfig = async (
    providerName: string,
    gameName: string,
    data: UpdateGameConfigRequest,
): Promise<ApiSuccessResponse> => {
    const response = await fetch(
        `${AGGREGATOR_API_BASE_URL}/aggregator/game/${encodeURIComponent(providerName)}/${encodeURIComponent(gameName)}`,
        {
            method: 'PUT',
            headers: getHeaders(),
            body: JSON.stringify(data),
            cache: 'no-store',
        },
    );

    if (!response.ok) {
        await handleApiError(response, 'Failed to update game configuration');
    }

    return { success: true };
};

/**
 * Combined save for both categories and providers
 */
export const saveGameConfiguration = async (
    categories: UpdateCategoryConfigRequest[],
    providers: UpdateProviderConfigRequest[],
): Promise<ApiSuccessResponse | ApiErrorResponse> => {
    const categoryResult = await saveGameCategoriesConfig(categories);
    if (!categoryResult.success) {
        return categoryResult;
    }

    const providerResult = await saveGameProvidersConfig(providers);
    return providerResult;
};

/**
 * Fetch aggregator credentials
 * GET /aggregator/credentials/:aggregatorId
 */
export const fetchAggregatorCredentials = async (
    aggregatorId: string,
): Promise<ProviderCredential[]> => {
    const response = await fetch(
        `${AGGREGATOR_API_BASE_URL}/aggregator/credentials/${aggregatorId}`,
        {
            method: 'GET',
            headers: getHeaders(),
            cache: 'no-store',
        },
    );

    if (!response.ok) {
        await handleApiError(response, 'Failed to fetch aggregator credentials');
    }

    const data = await response.json();
    return Array.isArray(data) ? data : data.credentials || data.data || [];
};

/**
 * Bulk update aggregator credentials
 * PUT /aggregator/credentials/:aggregatorId/bulk
 */
export const updateAggregatorCredentials = async (
    aggregatorId: string,
    credentials: UpdateCredentialsRequest[],
): Promise<ApiSuccessResponse> => {
    const response = await fetch(
        `${AGGREGATOR_API_BASE_URL}/aggregator/credentials/${aggregatorId}/bulk`,
        {
            method: 'PUT',
            headers: getHeaders(),
            body: JSON.stringify({ credentials }),
            cache: 'no-store',
        },
    );

    if (!response.ok) {
        await handleApiError(response, 'Failed to update aggregator credentials');
    }

    return { success: true };
};

/**
 * Save provider credential
 */
export const saveProviderCredential = async (credential: {
    providerId: string;
    currency: string;
    apiKey: string;
    secretKey: string;
}): Promise<ApiSuccessResponse | ApiErrorResponse> => {
    // Validate mandatory fields
    const errors: string[] = [];
    if (!credential.apiKey || credential.apiKey.trim() === '') {
        errors.push('API Key is required');
    }
    if (!credential.secretKey || credential.secretKey.trim() === '') {
        errors.push('Secret Key is required');
    }

    if (errors.length > 0) {
        return { success: false, errors };
    }

    const response = await fetch(
        `${AGGREGATOR_API_BASE_URL}/aggregator/credentials/${credential.providerId}/bulk`,
        {
            method: 'PUT',
            headers: getHeaders(),
            body: JSON.stringify({
                credentials: [
                    {
                        currency: credential.currency,
                        api_key: credential.apiKey,
                        api_secret: credential.secretKey,
                    },
                ],
            }),
            cache: 'no-store',
        },
    );

    if (!response.ok) {
        return handleApiErrorSoft(response);
    }

    return { success: true };
};
