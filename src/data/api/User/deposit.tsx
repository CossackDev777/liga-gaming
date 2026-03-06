import { USER_API_BASE_URL } from '@/lib/config';

export interface FetchDepositsParams {
    tenantId: string;
    page?: number;
    page_size?: number;
    status?: string;
    checking?: boolean;
    date_from?: number;
    date_to?: number;
    search?: string;
    search_username?: string;
    search_user_id?: string;
    search_reference?: string;
    search_device_id?: string;
    search_ip?: string;
    search_affiliate?: string;
    search_approved_by?: string;
    search_bank_account?: string;
    user_id?: string;
    affiliate_code?: string;
    gateway_id?: string;
    currency?: string;
    deposit_type?: string;
    sort_by?: string;
    sort_order?: 'asc' | 'desc';
}

export interface CreateDepositPayload {
    user_id: string;
    amount: number;
    currency: string;
    remark: string;
    bonus_code?: string;
}

export interface UpdateDepositPayload {
    status?: 'approved' | 'rejected';
    checking?: boolean;
    remark?: string;
    rejection_reason?: string;
}

export interface FetchUserDepositsParams {
    userId: string;
    page?: number;
    pageSize?: number;
    status?: string;
    deposit_type?: string;
    date_from?: number;
    date_to?: number;
    sort_by?: string;
    sort_order?: 'asc' | 'desc';
}

export interface Deposit {
    deposit_id: string;
    user_id: string;
    amount: number;
    currency: string;
    status: string;
    deposit_type: string;
    reference_number: string;
    created_at: number;
    remark?: string;
}

export interface DepositsResponse {
    deposits: Deposit[];
    summary?: {
        total_amount: number;
        completed_count: number;
        completed_amount: number;
    };
}

export interface WalletTransaction {
    id: string;
    type: 'deposit' | 'withdraw' | 'bonus';
    amount: number;
    currency: string;
    status: string;
    created_at: number;
    reference: string;
    remark?: string;
}

export interface WalletSummary {
    deposits: WalletTransaction[];
    withdrawals: WalletTransaction[];
    bonuses: WalletTransaction[];
    summary: {
        total_amount: number;
        completed_count: number;
        completed_amount: number;
    };
}

// Note: Admin deposit functions removed since we're only implementing user-specific routes

export async function fetchUserDeposits({
    userId,
    page = 1,
    pageSize = 20,
    status,
    deposit_type,
    date_from,
    date_to,
    sort_by = 'created_at',
    sort_order = 'desc',
}: FetchUserDepositsParams): Promise<DepositsResponse> {
    const params = new URLSearchParams({
        page: page.toString(),
        pageSize: pageSize.toString(),
        sort_by,
        sort_order,
    });

    if (status) params.append('status', status);
    if (deposit_type) params.append('deposit_type', deposit_type);
    if (date_from) params.append('date_from', String(date_from));
    if (date_to) params.append('date_to', String(date_to));

    const res = await fetch(`${USER_API_BASE_URL}/members/${userId}/deposits?${params.toString()}`);
    if (!res.ok) throw new Error('Failed to fetch user deposits');
    return res.json();
}

// Note: Admin-specific functions removed - using only user-specific routes

export async function fetchDepositById(userId: string, depositId: string): Promise<Deposit> {
    const res = await fetch(`${USER_API_BASE_URL}/members/${userId}/deposits/${depositId}`);
    if (!res.ok) throw new Error('User deposit not found');
    return res.json();
}

// Note: Only user-specific functions since we're not implementing admin routes

export async function createUserDeposit(
    userId: string,
    data: Omit<CreateDepositPayload, 'user_id'>,
): Promise<Deposit> {
    const res = await fetch(`${USER_API_BASE_URL}/members/${userId}/deposits`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to create user deposit');
    return res.json();
}

export async function updateUserDeposit(
    userId: string,
    depositId: string,
    data: UpdateDepositPayload,
): Promise<Deposit> {
    const res = await fetch(`${USER_API_BASE_URL}/members/${userId}/deposits/${depositId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to update user deposit');
    return res.json();
}

// Convenience functions (user-specific only)
export async function approveUserDeposit(
    userId: string,
    depositId: string,
    remark?: string,
): Promise<Deposit> {
    return updateUserDeposit(userId, depositId, {
        status: 'approved',
        remark,
    });
}

export async function rejectUserDeposit(
    userId: string,
    depositId: string,
    rejection_reason: string,
    remark?: string,
): Promise<Deposit> {
    return updateUserDeposit(userId, depositId, {
        status: 'rejected',
        rejection_reason,
        remark,
    });
}

export async function markUserDepositAsChecking(
    userId: string,
    depositId: string,
    remark?: string,
): Promise<Deposit> {
    return updateUserDeposit(userId, depositId, {
        checking: true,
        remark,
    });
}

// Helper function for wallet dialog
export async function fetchUserWalletSummary(userId: string): Promise<WalletSummary> {
    try {
        const deposits = await fetchUserDeposits({
            userId,
            pageSize: 1000,
        });

        const userDeposits = deposits.deposits || [];

        const depositTransactions = userDeposits
            .filter((d: Deposit) => d.deposit_type !== 'manual_admin')
            .map((d: Deposit) => ({
                id: d.deposit_id,
                type: 'deposit' as const,
                amount: d.amount,
                currency: d.currency,
                status: d.status,
                created_at: d.created_at,
                reference: d.reference_number,
                remark: d.remark,
            }));

        // Mock withdrawal transactions (implement similar API structure)
        const withdrawalTransactions = [
            {
                id: 'wit-001',
                type: 'withdraw' as const,
                amount: 200,
                currency: 'USD',
                status: 'completed',
                created_at: Date.now() - 86400000,
                reference: 'WIT20250101001',
                remark: 'Withdrawal to bank account',
            },
        ];

        const bonusTransactions = userDeposits
            .filter((d: Deposit) => d.deposit_type === 'manual_admin')
            .map((d: Deposit) => ({
                id: d.deposit_id,
                type: 'bonus' as const,
                amount: d.amount,
                currency: d.currency,
                status: d.status,
                created_at: d.created_at,
                reference: d.reference_number,
                remark: d.remark || 'Admin bonus',
            }));

        return {
            deposits: depositTransactions,
            withdrawals: withdrawalTransactions,
            bonuses: bonusTransactions,
            summary: deposits.summary || {
                total_amount: 0,
                completed_count: 0,
                completed_amount: 0,
            },
        };
    } catch (error) {
        console.error('Failed to fetch user wallet summary:', error);
        throw error;
    }
}
