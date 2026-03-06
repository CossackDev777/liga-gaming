export interface WithdrawalTransaction {
    withdrawal_id: string;
    user_id: string;
    username: string;
    user_tags: string[];
    amount: number;
    currency: string;
    status: 'pending' | 'approved' | 'rejected' | 'processing' | 'completed' | 'failed';
    checking: boolean;
    user_bank_account: {
        bank_name: string;
        account_number: string;
        account_name: string;
    };
    reference_number: string;
    remark?: string;
    affiliate?: {
        code: string;
    };
    risk_score: number;
    risk_flags: string[];
    verification_required: boolean;
    ip_address: string;
    device_info: {
        device_id: string;
        device_name: string;
        browser_fingerprint: string;
    };
    created_at: number;
    updated_at: number;
    approved_by?: string;
    approved_at?: number;
    completed_at?: number;
}

export interface WithdrawalSummary {
    total_amount: number;
    completed_count: number;
    completed_amount: number;
}

let mockWithdrawals: WithdrawalTransaction[] = [];

export function getMockWithdrawals(): WithdrawalTransaction[] {
    if (!mockWithdrawals) {
        mockWithdrawals = generateInitialMockWithdrawals();
    }
    return mockWithdrawals;
}

// Import this function to get actual users for realistic withdrawals
import { getMockUsers } from './userTableData';

function generateInitialMockWithdrawals(): WithdrawalTransaction[] {
    const statuses = [
        'pending',
        'approved',
        'rejected',
        'processing',
        'completed',
        'failed',
    ] as const;
    const riskFlags = [
        'large_amount',
        'suspicious',
        'new_account',
        'vpn_detected',
        'multiple_accounts',
    ];
    const currencies = ['USD', 'EUR', 'THB', 'SGD'];

    // Get actual users for this tenant
    const users = getMockUsers();

    if (users.length === 0) {
        console.warn(`No users found, creating empty withdrawals array`);
        return [];
    }

    const withdrawals: WithdrawalTransaction[] = [];

    // Create 1-3 withdrawals per user (less than deposits)
    users.forEach((user) => {
        const withdrawalsPerUser = Math.floor(Math.random() * 3) + 1; // 1-3 withdrawals

        for (let i = 0; i < withdrawalsPerUser; i++) {
            const createdAt = Date.now() - Math.random() * 30 * 86400000; // Random date within last 30 days
            const status = statuses[Math.floor(Math.random() * statuses.length)];
            const amount = Math.floor(Math.random() * 2000) + 50; // Smaller amounts than deposits
            const riskScore = Math.floor(Math.random() * 100);

            const withdrawal: WithdrawalTransaction = {
                withdrawal_id: `wd-${user.user_id}-${createdAt}-${i}`,
                user_id: user.user_id,
                username: user.username,
                user_tags: user.tags?.map((tag) => tag.tag_name) || [],
                amount,
                currency:
                    user.currency || currencies[Math.floor(Math.random() * currencies.length)],
                status,
                checking: Math.random() > 0.8,
                user_bank_account: {
                    bank_name: user.bank_info.bank_name,
                    account_number: user.bank_info.bank_account_number,
                    account_name: user.bank_info.bank_account_name,
                },
                reference_number: `WD${new Date(createdAt).getFullYear()}${String(new Date(createdAt).getMonth() + 1).padStart(2, '0')}${String(new Date(createdAt).getDate()).padStart(2, '0')}${String(withdrawals.length + 1).padStart(3, '0')}`,
                remark:
                    status === 'approved'
                        ? 'Withdrawal processed successfully'
                        : status === 'rejected'
                          ? 'Failed verification'
                          : undefined,
                affiliate:
                    Math.random() > 0.7
                        ? { code: `AFF${Math.floor(Math.random() * 1000)}` }
                        : undefined,
                risk_score: riskScore,
                risk_flags:
                    riskScore > 70 ? [riskFlags[Math.floor(Math.random() * riskFlags.length)]] : [],
                verification_required: riskScore > 80 || amount > 1000,
                ip_address: `192.168.1.${Math.floor(Math.random() * 255)}`,
                device_info: {
                    device_id: `dev-${Math.random().toString(36).substr(2, 9)}`,
                    device_name: [
                        'iPhone 15 Pro',
                        'Samsung Galaxy S24',
                        'Chrome Browser',
                        'Firefox Browser',
                    ][Math.floor(Math.random() * 4)],
                    browser_fingerprint: `fp-${Math.random().toString(36).substr(2, 9)}`,
                },
                created_at: createdAt,
                updated_at: createdAt + Math.random() * 86400000,
                approved_by:
                    status === 'approved' ? `admin_${Math.floor(Math.random() * 10)}` : undefined,
                approved_at:
                    status === 'approved' ? createdAt + Math.random() * 86400000 : undefined,
                completed_at:
                    status === 'completed' ? createdAt + Math.random() * 86400000 * 2 : undefined,
            };

            withdrawals.push(withdrawal);
        }
    });

    // Sort by created_at descending (newest first)
    withdrawals.sort((a, b) => b.created_at - a.created_at);

    return withdrawals;
}

export function addMockWithdrawal(withdrawal: WithdrawalTransaction): WithdrawalTransaction {
    const withdrawals = getMockWithdrawals();
    withdrawals.unshift(withdrawal);
    return withdrawal;
}

export function updateMockWithdrawal(
    withdrawalId: string,
    updates: Partial<WithdrawalTransaction>,
): WithdrawalTransaction | null {
    const withdrawals = getMockWithdrawals();
    const index = withdrawals.findIndex((w) => w.withdrawal_id === withdrawalId);

    if (index === -1) return null;

    const currentWithdrawal = withdrawals[index];
    const updatedWithdrawal = {
        ...currentWithdrawal,
        ...updates,
        updated_at: Date.now(),
    };

    withdrawals[index] = updatedWithdrawal;
    return updatedWithdrawal;
}

// Helper function to reset mock data for a tenant (useful for testing)
export function resetMockWithdrawals(): void {
    mockWithdrawals = [];
}

// Helper function to get withdrawals for a specific user
export function getUserMockWithdrawals(userId: string): WithdrawalTransaction[] {
    const allWithdrawals = getMockWithdrawals();
    return allWithdrawals.filter((withdrawal) => withdrawal.user_id === userId);
}
