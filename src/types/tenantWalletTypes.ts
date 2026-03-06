export interface GetWalletTenantBalancesRequest {
    include_children?: boolean;
    convert_to?: string;
}

export interface WalletTenantBalanceRecord {
    currency: string;
    balance: number;
    available_balance: number;
    locked_balance: number;
    usd_equivalent: number;
    last_transaction: number;
    daily_change: number;
}

export interface WalletTenantSummary {
    total_usd_value: number;
    currencies_count: number;
    last_activity: number;
}

export interface WalletChildTenantBalances {
    tenant_id: string;
    balances: WalletTenantBalanceRecord[];
}

export interface GetWalletTenantBalancesResponse {
    tenant: {
        tenant_id: string;
        tenant_name: string;
        tenant_type: string;
    };
    data: WalletTenantBalanceRecord[];
    summary: WalletTenantSummary;
    child_balances?: WalletChildTenantBalances[];
    timestamp: number;
    request_id: string;
}

export interface GetWalletBalanceResponse {
    tenant: {
        tenant_id: string;
        tenant_name: string;
        tenant_type: string;
    };
    balances: WalletTenantBalanceRecord[];
    summary: WalletTenantSummary;
    child_balances?: WalletTenantBalanceRecord[];
    timestamp: number;
    request_id: string;
}
