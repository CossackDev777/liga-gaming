import { AGGREGATOR_API_BASE_URL, WALLET_API_BASE_URL } from '@/lib/config';
import { getAccessToken, getTenantId } from '@/utils/authStorage';

// ============ TYPES ============

export type OptionType = 'SPORTS' | 'LIVE_CASINO';

export interface GameProviderInfo {
    game_provider_id: string;
    name: string;
}

// Betting package option from API
export interface BetPackageOption {
    master_table_id: string;
    ref_dec: string;
    ref_value: string;
}

// Sports config per currency (4 fields per swagger)
export interface SportsCurrencyConfig {
    aggregator_config_id: string;
    min_bet: number;
    max_bet: number;
    max_match: number;
    max_parlay: number;
}

// Live Casino config per currency
export interface LiveCasinoCurrencyConfig {
    aggregator_config_id: string;
    selected_bet_packages: string | null;
    bet_packages: BetPackageOption[];
}

// Provider config row (dynamic currency keys)
export interface ProviderConfigRow {
    game_provider: GameProviderInfo;
    [currency: string]:
        | GameProviderInfo
        | SportsCurrencyConfig
        | LiveCasinoCurrencyConfig
        | undefined;
}

// GET /aggregator/configs response
export interface AggregatorConfigsResponse {
    category: OptionType;
    configs: ProviderConfigRow[];
}

// GET /wallet/currencies/tenant response
export interface TenantCurrenciesResponse {
    currencies: string[];
    total_count: number;
    request_id: string;
}

// PUT /aggregator/configs/{id} request for SPORTS
export interface UpdateSportsConfigRequest {
    min_bet?: number;
    max_bet?: number;
    max_match?: number;
    max_parlay?: number;
    updated_by?: string;
}

// PUT /aggregator/configs/{id} request for LIVE_CASINO
export interface UpdateLiveCasinoConfigRequest {
    selected_bet_packages?: string;
    updated_by?: string;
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
            console.error('[API] Error Response:', errorBody);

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
        }
    } catch {
        // If parsing fails, use the default message
    }

    throw new Error(errorMessage || defaultMessage);
};

// ============ API FUNCTIONS ============

/**
 * Fetch tenant currencies from Wallet Service
 * GET /wallet/currencies/tenant
 */
export async function fetchTenantCurrencies(): Promise<string[]> {
    const response = await fetch(`${WALLET_API_BASE_URL}/wallet/currencies/tenant`, {
        method: 'GET',
        headers: getHeaders(),
        cache: 'no-store',
    });

    if (!response.ok) {
        await handleApiError(response, 'Failed to fetch tenant currencies');
    }

    const data: TenantCurrenciesResponse = await response.json();
    return data.currencies;
}

/**
 * Fetch aggregator configs by option type
 * GET /aggregator/configs?option_type=SPORTS|LIVE_CASINO
 */
export async function fetchAggregatorConfigs(
    optionType: OptionType,
    gameProviderId?: string,
): Promise<AggregatorConfigsResponse> {
    const params = new URLSearchParams({
        option_type: optionType,
    });

    if (gameProviderId) {
        params.append('game_provider_id', gameProviderId);
    }

    const response = await fetch(
        `${AGGREGATOR_API_BASE_URL}/aggregator/configs?${params.toString()}`,
        {
            method: 'GET',
            headers: getHeaders(),
            cache: 'no-store',
        },
    );

    if (!response.ok) {
        await handleApiError(response, `Failed to fetch ${optionType} configs`);
    }

    return response.json();
}

/**
 * Update single aggregator config by ID
 * PUT /aggregator/configs/{aggregator_config_id}
 */
export async function updateAggregatorConfig(
    aggregatorConfigId: string,
    updates: UpdateSportsConfigRequest | UpdateLiveCasinoConfigRequest,
): Promise<void> {
    const userId = getUserIdFromToken();
    const payload = {
        ...updates,
        updated_by: updates.updated_by || userId || 'admin',
    };

    const response = await fetch(
        `${AGGREGATOR_API_BASE_URL}/aggregator/configs/${aggregatorConfigId}`,
        {
            method: 'PUT',
            headers: getHeaders(),
            body: JSON.stringify(payload),
        },
    );

    if (!response.ok) {
        await handleApiError(response, 'Failed to update config');
    }
}

// ============ HELPER FUNCTIONS FOR UI ============

/**
 * Extract sports config from provider row
 */
export function getSportsConfig(
    row: ProviderConfigRow,
    currency: string,
): SportsCurrencyConfig | null {
    const config = row[currency];
    if (!config || typeof config !== 'object' || 'game_provider_id' in config) {
        return null;
    }
    if ('min_bet' in config && !('bet_packages' in config)) {
        return config as SportsCurrencyConfig;
    }
    return null;
}

/**
 * Extract live casino config from provider row
 */
export function getLiveCasinoConfig(
    row: ProviderConfigRow,
    currency: string,
): LiveCasinoCurrencyConfig | null {
    const config = row[currency];
    if (!config || typeof config !== 'object' || 'game_provider_id' in config) {
        return null;
    }
    if ('bet_packages' in config) {
        return config as LiveCasinoCurrencyConfig;
    }
    return null;
}

/**
 * Extract all unique currencies from config response
 */
export function extractCurrenciesFromConfigs(response: AggregatorConfigsResponse): string[] {
    const currencySet = new Set<string>();
    for (const row of response.configs) {
        for (const key of Object.keys(row)) {
            if (key !== 'game_provider') {
                currencySet.add(key);
            }
        }
    }
    return Array.from(currencySet).sort();
}
