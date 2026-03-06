export interface FetchWithdrawalsParams {
    tenantId?: string;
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
    search_risk_flags?: string;
    user_id?: string;
    affiliate_code?: string;
    currency?: string;
    reference_number?: string;
    sort_by?: string;
    sort_order?: 'asc' | 'desc';
}

export interface CreateWithdrawalPayload {
    user_id: string;
    amount: number;
    currency: string;
    merchant_account_id: string;
    remark: string;
}

export interface UpdateWithdrawalPayload {
    status?: 'approved' | 'rejected' | 'processing' | 'completed';
    checking?: boolean;
    remark?: string;
    rejection_reason?: string;
    transaction_reference?: string;
    merchant_account_id?: string;
}

export interface FetchUserWithdrawalsParams {
    userId: string;
    page?: number;
    pageSize?: number;
    status?: string;
    date_from?: number;
    date_to?: number;
    sort_by?: string;
    sort_order?: 'asc' | 'desc';
}

export interface Withdrawal {
    withdrawal_id: string;
    user_id: string;
    amount: number;
    currency: string;
    status: string;
    reference_number: string;
    created_at: number;
    remark?: string;
    merchant_account_id?: string;
    transaction_reference?: string;
}

export interface WithdrawalsResponse {
    withdrawals: Withdrawal[];
    summary?: {
        total_amount: number;
        completed_count: number;
        completed_amount: number;
    };
}

export interface WalletWithdrawalTransaction {
    id: string;
    type: 'withdraw';
    amount: number;
    currency: string;
    status: string;
    created_at: number;
    reference: string;
    remark?: string;
}

export interface UserWalletWithdrawals {
    withdrawals: WalletWithdrawalTransaction[];
    summary: {
        total_amount: number;
        completed_count: number;
        completed_amount: number;
    };
}

// User-specific withdrawal functions for the wallet dialog

export async function fetchUserWithdrawals({
    userId,
    page = 1,
    pageSize = 20,
    status,
    date_from,
    date_to,
    sort_by = 'created_at',
    sort_order = 'desc',
}: FetchUserWithdrawalsParams): Promise<WithdrawalsResponse> {
    const params = new URLSearchParams({
        page: page.toString(),
        pageSize: pageSize.toString(),
        sort_by,
        sort_order,
    });

    if (status) params.append('status', status);
    if (date_from) params.append('date_from', String(date_from));
    if (date_to) params.append('date_to', String(date_to));

    const res = await fetch(`/api/members/${userId}/withdrawals?${params.toString()}`);
    if (!res.ok) throw new Error('Failed to fetch user withdrawals');
    return res.json();
}

export async function fetchWithdrawalById(
    userId: string,
    withdrawalId: string,
): Promise<Withdrawal> {
    const res = await fetch(`/api/members/${userId}/withdrawals/${withdrawalId}`);
    if (!res.ok) throw new Error('User withdrawal not found');
    return res.json();
}

export async function createUserWithdrawal(
    userId: string,
    data: Omit<CreateWithdrawalPayload, 'user_id'>,
): Promise<Withdrawal> {
    const res = await fetch(`/api/members/${userId}/withdrawals`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to create user withdrawal');
    return res.json();
}

export async function updateUserWithdrawal(
    userId: string,
    withdrawalId: string,
    data: UpdateWithdrawalPayload,
): Promise<Withdrawal> {
    const res = await fetch(`/api/members/${userId}/withdrawals/${withdrawalId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to update user withdrawal');
    return res.json();
}

// Convenience functions (user-specific only)
export async function approveUserWithdrawal(
    userId: string,
    withdrawalId: string,
    merchant_account_id: string,
    remark?: string,
): Promise<Withdrawal> {
    return updateUserWithdrawal(userId, withdrawalId, {
        status: 'approved',
        merchant_account_id,
        remark,
    });
}

export async function rejectUserWithdrawal(
    userId: string,
    withdrawalId: string,
    rejection_reason: string,
    remark?: string,
): Promise<Withdrawal> {
    return updateUserWithdrawal(userId, withdrawalId, {
        status: 'rejected',
        rejection_reason,
        remark,
    });
}

export async function completeUserWithdrawal(
    userId: string,
    withdrawalId: string,
    transaction_reference: string,
    remark?: string,
): Promise<Withdrawal> {
    return updateUserWithdrawal(userId, withdrawalId, {
        status: 'completed',
        transaction_reference,
        remark,
    });
}

export async function markUserWithdrawalAsChecking(
    userId: string,
    withdrawalId: string,
    remark?: string,
): Promise<Withdrawal> {
    return updateUserWithdrawal(userId, withdrawalId, {
        checking: true,
        remark,
    });
}

// Helper function for wallet dialog
export async function fetchUserWalletWithdrawals(userId: string): Promise<UserWalletWithdrawals> {
    try {
        const withdrawals = await fetchUserWithdrawals({
            userId,
            pageSize: 1000,
        });

        const userWithdrawals = withdrawals.withdrawals || [];

        const withdrawalTransactions = userWithdrawals.map((w: Withdrawal) => ({
            id: w.withdrawal_id,
            type: 'withdraw' as const,
            amount: w.amount,
            currency: w.currency,
            status: w.status,
            created_at: w.created_at,
            reference: w.reference_number,
            remark: w.remark,
        }));

        return {
            withdrawals: withdrawalTransactions,
            summary: withdrawals.summary || {
                total_amount: 0,
                completed_count: 0,
                completed_amount: 0,
            },
        };
    } catch (error) {
        console.error('Failed to fetch user wallet withdrawals:', error);
        throw error;
    }
}
