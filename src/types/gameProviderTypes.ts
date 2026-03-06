// Status enum
export type GameProviderStatus = 'ACTIVE' | 'INACTIVE';

// Configuration mode enum
export type ConfigurationMode = 'GLOBAL' | 'PER_CURRENCY';

// Health status enum
export type HealthStatus = 'HEALTHY' | 'DEGRADED' | 'UNHEALTHY' | 'UNKNOWN';

// Credential type for provider configuration
export interface GameProviderCredential {
    id: string;
    base_url?: string;
    api_key: string;
    secret_key: string;
    currency_code?: string;
}

// Main Game Provider entity
export interface GameProvider {
    id: string;
    name: string;
    code: string;
    provider_name: string;
    aggregator_id?: string;
    aggregator_name?: string;
    is_using_aggregator: boolean;
    configuration_mode: ConfigurationMode;
    status: GameProviderStatus;
    is_active: boolean;
    master_game_provider_id?: string;
    credentials?: GameProviderCredential[];
    // Direct access fields for modal display
    base_url?: string;
    api_key?: string;
    secret_key?: string;
    supports_multiple_currencies?: boolean;
    created_by: string;
    created_at: string;
    updated_by: string;
    updated_at: string;
}

// List response with pagination
export interface ListGameProvidersResponse {
    data: GameProvider[];
    total: number;
    page: number;
    limit: number;
    total_pages: number;
}

// Query parameters for listing
export interface ListGameProvidersParams {
    page?: number;
    limit?: number;
    search?: string;
    status?: 'ALL' | GameProviderStatus;
}

// Create game provider request
export interface CreateGameProviderRequest {
    provider_name: string;
    aggregator_id: string;
    is_active: boolean;
    credentials: CredentialInput[];
}

// Update game provider request
export interface UpdateGameProviderRequest {
    provider_name?: string;
    is_using_aggregator?: boolean;
    aggregator_name?: string;
    configuration_mode?: ConfigurationMode;
    status?: GameProviderStatus;
    master_game_provider_id?: string;
    credentials?: GameProviderCredential[];
}

// Health Dashboard Item
export interface HealthDashboardItem {
    provider_id: string;
    provider_name: string;
    status: HealthStatus;
    last_check: string;
    response_time_ms?: number;
    error_message?: string;
    uptime_percentage?: number;
}

// Health History Entry
export interface HealthHistoryEntry {
    id: string;
    provider_id: string;
    status: HealthStatus;
    response_time_ms: number;
    checked_at: string;
    error_message?: string;
}

// Health History Response
export interface GetHealthHistoryResponse {
    data: HealthHistoryEntry[];
    provider_id: string;
    period: string;
}

// Test Connection Request
export interface TestConnectionRequest {
    base_url: string;
    api_key: string;
    secret_key: string;
}

// Test Connection Response
export interface TestConnectionResponse {
    success: boolean;
    message: string;
    response_time_ms?: number;
}

// Master Game Provider (available providers to configure)
export interface MasterGameProvider {
    id: string;
    name: string;
    code: string;
    logo_url?: string;
    description?: string;
    supported_currencies?: string[];
}

// Dropdown option type
export interface DropdownOption {
    value: string;
    label: string;
}

// Provider dropdown option with aggregator reference
export interface ProviderDropdownOption extends DropdownOption {
    aggregator_id: string;
}

// Credential from init endpoint (per currency)
export interface InitCredential {
    id: string;
    aggregator_id: string;
    currency: string;
    api_key: string | null;
    api_secret: string | null;
    api_endpoint: string;
    status: 'PENDING' | 'ACTIVE' | 'DISABLED';
}

// Game Provider Init Response (GET /game-providers/init)
export interface GameProviderInitResponse {
    aggregators: DropdownOption[];
    game_providers: ProviderDropdownOption[];
    credentials: InitCredential[];
}

// Credential input for create/update
export interface CredentialInput {
    id: string;
    api_key: string;
    secret_key: string;
}
