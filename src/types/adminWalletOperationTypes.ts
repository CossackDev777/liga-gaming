export interface AdminWalletTransfer {
    transfer_id: string;
    direction: 'TENANT_TO_ADMIN' | 'ADMIN_TO_TENANT';
    tenant_name: string;
    admin_name: string;
    amount: number;
    currency: string;
    balance_before: number;
    balance_after: number;
    status: string;
    created_by: string;
    created_at: number;
}

export interface GetWalletAdminTransfersRequest {
    admin_name?: string;
    admin_id?: string;
    tenant_id?: string;
    direction?: string;
    currency?: string;
    date_from?: number;
    date_to?: number;
    page?: number;
    page_size?: number;
}

export interface GetWalletAdminTransfersResponse {
    data: AdminWalletTransfer[];
    summary: {
        total_to_admins: Record<string, number>;
        total_to_tenants: Record<string, number>;
    };
    page: number;
    page_size: number;
    total_count: number;
    total_pages: number;
    timestamp: number;
    request_id: string;
}
