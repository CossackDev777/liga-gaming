export interface DepositTransaction {
    deposit_id: string;
    user_id: string;
    username: string;
    user_tags: string[];
    amount: number;
    currency: string;
    status: 'pending' | 'approved' | 'rejected' | 'processing' | 'completed' | 'failed';
    checking: boolean;
    deposit_type: 'manual' | 'gateway' | 'crypto' | 'manual_admin';
    gateway_id?: string;
    gateway_name?: string;
    bank_account?: {
        account_id: string;
        bank_name: string;
        account_number: string;
        account_name: string;
    };
    reference_number: string;
    receipt_url?: string;
    remark?: string;
    affiliate?: {
        code: string;
        username: string;
    };
    ip_address: string;
    device_info: {
        device_id: string;
        device_name: string;
        browser_fingerprint: string;
    };
    processing_time?: number;
    created_at: number;
    updated_at: number;
    approved_by?: string;
    approved_at?: number;
}

export interface DepositSummary {
    total_amount: number;
    completed_count: number;
    completed_amount: number;
}

let mockDeposits: DepositTransaction[] = [];

export function getMockDeposits(): DepositTransaction[] {
    if (!mockDeposits) {
        mockDeposits = generateInitialMockDeposits();
    }
    return mockDeposits;
}

// Import this function to get actual users for realistic deposits
import { getMockUsers } from './userTableData';

function generateInitialMockDeposits(): DepositTransaction[] {
    const depositTypes = ['manual', 'gateway', 'crypto', 'manual_admin'] as const;
    const statuses = [
        'pending',
        'approved',
        'rejected',
        'processing',
        'completed',
        'failed',
    ] as const;
    const currencies = ['USD', 'EUR', 'THB', 'SGD'];

    // Get actual users for this tenant
    const users = getMockUsers();

    if (users.length === 0) {
        console.warn(`No users found, creating empty deposits array`);
        return [];
    }

    // Generate deposits for actual users
    const deposits: DepositTransaction[] = [];

    // Create 3-7 deposits per user
    users.forEach((user) => {
        const depositsPerUser = Math.floor(Math.random() * 8) + 5; // 3-7 deposits

        for (let i = 0; i < depositsPerUser; i++) {
            const createdAt = Date.now() - Math.random() * 30 * 86400000; // Random date within last 30 days
            const status = statuses[Math.floor(Math.random() * statuses.length)];
            const depositType = depositTypes[Math.floor(Math.random() * depositTypes.length)];
            const amount = Math.floor(Math.random() * 5000) + 100;

            const deposit: DepositTransaction = {
                deposit_id: `dep-${user.user_id}-${createdAt}-${i}`,
                user_id: user.user_id, // Use actual user ID
                username: user.username, // Use actual username
                user_tags: user.tags?.map((tag) => tag.tag_name) || [],
                amount,
                currency:
                    user.currency || currencies[Math.floor(Math.random() * currencies.length)],
                status,
                checking: Math.random() > 0.8,
                deposit_type: depositType,
                gateway_id:
                    depositType === 'gateway'
                        ? `gw-${Math.random().toString(36).substr(2, 9)}`
                        : undefined,
                gateway_name: depositType === 'gateway' ? 'PayPal' : undefined,
                bank_account:
                    depositType === 'manual'
                        ? {
                              account_id: `acc-${Math.random().toString(36).substr(2, 9)}`,
                              bank_name: 'Kasikorn Bank',
                              account_number: `****${Math.floor(Math.random() * 10000)
                                  .toString()
                                  .padStart(4, '0')}`,
                              account_name: 'Company Ltd',
                          }
                        : undefined,
                reference_number: `DEP${new Date(createdAt).getFullYear()}${String(new Date(createdAt).getMonth() + 1).padStart(2, '0')}${String(new Date(createdAt).getDate()).padStart(2, '0')}${String(deposits.length + 1).padStart(3, '0')}`,
                receipt_url:
                    depositType === 'manual'
                        ? `https://storage.example.com/receipts/dep-${deposits.length}.jpg`
                        : undefined,
                remark: Math.random() > 0.6 ? 'Verified and processed' : undefined,
                affiliate:
                    Math.random() > 0.7
                        ? {
                              code: `AFF${Math.floor(Math.random() * 1000)}`,
                              username: `affiliate_${Math.floor(Math.random() * 100)}`,
                          }
                        : undefined,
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
                processing_time:
                    status === 'completed' ? Math.floor(Math.random() * 3600) : undefined,
                created_at: createdAt,
                updated_at: createdAt + Math.random() * 86400000,
                approved_by:
                    status === 'approved' ? `admin_${Math.floor(Math.random() * 10)}` : undefined,
                approved_at:
                    status === 'approved' ? createdAt + Math.random() * 86400000 : undefined,
            };

            deposits.push(deposit);
        }
    });

    // Sort by created_at descending (newest first)
    deposits.sort((a, b) => b.created_at - a.created_at);

    return deposits;
}

export function addMockDeposit(deposit: DepositTransaction): DepositTransaction {
    const deposits = getMockDeposits();
    deposits.unshift(deposit);
    return deposit;
}

export function updateMockDeposit(
    depositId: string,
    updates: Partial<DepositTransaction>,
): DepositTransaction | null {
    const deposits = getMockDeposits();
    const index = deposits.findIndex((d) => d.deposit_id === depositId);

    if (index === -1) return null;

    const currentDeposit = deposits[index];
    const updatedDeposit = {
        ...currentDeposit,
        ...updates,
        updated_at: Date.now(),
    };

    deposits[index] = updatedDeposit;
    return updatedDeposit;
}

// Helper function to reset mock data for a tenant (useful for testing)
export function resetMockDeposits(): void {
    mockDeposits = [];
}

// Helper function to get deposits for a specific user
export function getUserMockDeposits(userId: string): DepositTransaction[] {
    const allDeposits = getMockDeposits();
    return allDeposits.filter((deposit) => deposit.user_id === userId);
}
