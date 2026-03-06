export interface CurrencyStatistics {
    total_volume_24h: number;
    transaction_count_24h: number;
}

export interface Currency {
    currency_id: string;
    currency_code: string;
    currency_name: string;
    symbol: string;
    decimal_places: number;
    exchange_rate: number;
    auto_update_rate: boolean;
    last_rate_update: number;
    is_crypto: boolean;
    network: string | null;
    status: string;
    statistics: CurrencyStatistics;
    created_at: number;
    updated_at: number;
}

export type CurrencyWithoutStats = Omit<Currency, 'statistics'>;

export interface GetWalletCurrenciesRequest {
    page?: number;
    page_size?: number;
    status?: string;
    is_crypto?: boolean;
    search?: string;
    has_wallets?: boolean;
    include_stats?: boolean;
    sort_by?: string;
    sort_order?: string;
}

export interface GetWalletCurrenciesResponse {
    data: Currency[];
    page: number;
    page_size: number;
    total_count: number;
    total_pages: number;
    timestamp: number;
    request_id: string;
}

export interface PostWalletCurrenciesRequest {
    currency_code: string;
    currency_name: string;
    symbol: string;
    decimal_places: number;
    auto_update_rate?: boolean;
    is_crypto?: boolean;
    network?: string;
    contract_address?: string;
}

export interface PostWalletCurrenciesResponse {
    message: string;
    timestamp: number;
    request_id: string;
}

export interface PutWalletCurrenciesRequest {
    currency_name?: string;
    symbol?: string;
    auto_update_rate?: boolean;
}

export interface PutWalletCurrenciesResponse {
    message: string;
    timestamp: number;
    request_id: string;
}

export interface PutWalletCurrenciesStatusRequest {
    status: 'ACTIVE' | 'INACTIVE';
    reason?: string;
    force?: boolean;
    migration_currency?: string;
    migration_deadline?: number;
    notify_users?: boolean;
}

export interface PutWalletCurrenciesStatusResponse {
    message: string;
    timestamp: number;
    request_id: string;
}

export interface GetWalletParentCurrenciesRequest {
    tenant_id: string;
}

export interface GetWalletParentCurrenciesResponse {
    currencies: string[];
    total_count: number;
    request_id: string;
}
