export interface Transaction {
    transaction_id: string;
    wallet_id: string;
    user_id: string;
    username: string;
    email: string;
    phone: string;
    type: string;
    bank_info: {
        bank_name: string;
        account_number: string;
        account_name: string;
    };
    amount: number;
    currency: string;
    wallet_type: string;
    balance_before: number;
    balance_after: number;
    status: string;
    reference_id: string;
    payment_reference: string | null;
    description: string;
    metadata?: object;
    related_transaction_id: string | null;
    created_at: number;
    updated_at: number;
    completed_at: number | null;
    processing_time: number | null;
}

export interface GetWalletTransactionsRequest {
    page?: number;
    page_size?: number;
    user_id?: string;
    wallet_id?: string;
    type?: string;
    status?: string;
    currency?: string;
    wallet_type?: string;
    date_from?: number;
    date_to?: number;
    amount_min?: number;
    amount_max?: number;
    reference_id?: string;
    payment_reference?: string;
    include_metadata?: boolean;
    sort_by?: string;
    sort_order?: string;
    search_username?: string;
}

export interface GetWalletTransactionsResponse {
    data: Transaction[];
    summary: {
        total_count: number;
        by_type: Record<string, number>;
        by_status: Record<string, number>;
        total_amount: Record<string, Record<string, number>>;
    };
    page: number;
    page_size: number;
    total_count: number;
    total_pages: number;
    timestamp: number;
    request_id: string;
}
