export interface Adjustment {
    adjustment_id: string;
    transaction_id: string;
    user_id: string;
    username: string;
    type: string;
    amount: number;
    currency: string;
    wallet_type: string;
    balance_before: number;
    balance_after: number;
    reason: string;
    reference: string;
    status: string;
    created_by: string;
    created_by_name: string;
    created_at: number;
    completed_at: number;
}

export interface GetWalletAdjustmentsRequest {
    page?: number;
    page_size?: number;
    user_id?: string;
    type?: string;
    currency?: string;
    wallet_type?: string;
    status?: string;
    created_by?: string;
    search_username?: string;
    search_transaction_id?: string;
    search_reference?: string;
    date_from?: number;
    date_to?: number;
    sort_by?: string;
    sort_order?: string;
    summary_only?: boolean;
}

export interface GetWalletAdjustmentsResponse {
    data: Adjustment[];
    total_count: number;
    page: number;
    page_size: number;
}

export interface PostWalletAdjustmentsRequest {
    user_id: string;
    type: string;
    amount: number;
    currency: string;
    wallet_type: string;
    reason: string;
    reference?: string;
}

export interface PostWalletAdjustmentsResponse {
    adjustment_id: string;
    transaction_id: string;
    user_id: string;
    username: string;
    type: string;
    amount: number;
    currency: string;
    wallet_type: string;
    balance_before: number;
    balance_after: number;
    reason: string;
    reference: string;
    status: string;
    created_by: string;
    created_by_name: string;
    created_at: number;
    completed_at: number;
}
