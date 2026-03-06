declare global {
    var __mockUsers: User[] | undefined;
}

export interface User {
    user_id: string;
    username: string;
    email: string;
    phone: string;
    bank_info: {
        bank_name: string;
        bank_account_name: string;
        bank_account_number: string;
    };
    status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
    vip_level: 'A' | 'B' | 'C' | 'D' | 'E';
    currency: string;

    tags: {
        tag_name: string;
        tag_color: string;
    }[];

    remarks: string;
    address: string;

    referred_by: string | null;
    registration_time: number;
    last_login_time: number;
    registration_ip: string;
    registration_domain: string;
    last_login_ip: string;
    risk_level: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    kyc_status: 'PENDING' | 'VERIFIED' | 'REJECTED';
    wallet_balance: number;
    total_deposits: number;
    total_withdrawals: number;
    total_turnover: number;
    total_winloss: number;
}

const mockUsers = globalThis.__mockUsers ?? (globalThis.__mockUsers = []);

function generateInitialMockUsers(): User[] {
    return Array.from({ length: 23 }, (_, i) => {
        const userId = `user-${i + 1}`;
        const affiliateId = `affiliate-${i + 1}`;

        const riskLevels = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] as const;
        const vipLevels = ['A', 'B', 'C', 'D', 'E'] as const;
        const statuses = ['ACTIVE', 'INACTIVE', 'SUSPENDED'] as const;
        const kycStatuses = ['PENDING', 'VERIFIED', 'REJECTED'] as const;

        return {
            user_id: userId,
            username: `user${i + 1}`,
            email: `user${i + 1}@example.com`,
            phone: `+123456789${i}`,
            status: statuses[i % 3],
            vip_level: vipLevels[i % 5],
            currency: 'USD',
            tags: [
                { tag_name: 'VIP', tag_color: '#FFD700' },
                { tag_name: 'High Roller', tag_color: '#FF6B35' },
            ],
            remarks: 'Frequent player, prefers slots',
            address: `${123 + i} Street, City, Country`,
            bank_info: {
                bank_name: `Bank Example ${i + 1}`,
                bank_account_name: `John Doe ${i + 1}`,
                bank_account_number: `${123456789 + i}`,
            },
            affiliate: {
                affiliate_id: affiliateId,
                affiliate_code: `AFF${i + 1}`,
            },
            referred_by: i % 3 === 0 ? `user${i}` : null,
            registration_time: Date.now() - i * 10000000,
            last_login_time: Date.now() - i * 5000000,
            registration_ip: `192.168.1.${100 + (i % 50)}`,
            registration_domain: 'example.com',
            last_login_ip: `192.168.1.${101 + (i % 50)}`,
            risk_level: riskLevels[i % 4],
            risk_score: Math.floor(Math.random() * 100),
            wallet_balance: 1250.5 + i * 100,
            kyc_status: kycStatuses[i % 3],
            kyc_verified_at: Date.now() - i * 1000000,
            total_deposits: 5000.0 + i * 500,
            total_withdrawals: 3750.0 + i * 300,
            total_turnover: 15000.0 + i * 1000,
            total_winloss: Math.random() > 0.5 ? Math.random() * 1000 : -Math.random() * 1000,
            login_attempts: [
                {
                    timestamp: Date.now() - i * 10000,
                    ip_address: `192.168.1.${101 + (i % 50)}`,
                    device: 'Chrome/Windows',
                    status: Math.random() > 0.1 ? 'SUCCESS' : 'FAILED',
                },
            ],
            security_settings: {
                two_factor_enabled: Math.random() > 0.5,
                login_alerts_enabled: Math.random() > 0.5,
                allowed_ips: Array.from({ length: 3 }, (_, i) => `192.168.1.${100 + i}`),
            },
        };
    });
}

export function getMockUsers(): User[] {
    if (mockUsers.length === 0) {
        mockUsers.push(...generateInitialMockUsers());
    }
    return mockUsers;
}

export function addMockUser(user: User): User {
    getMockUsers();
    mockUsers.push(user);
    return user;
}

export function updateMockUser(userId: string, updates: Partial<User>): User | null {
    const users = getMockUsers();

    const index = users.findIndex((u) => u.user_id === userId);

    if (index === -1) return null;

    const currentUser = users[index];

    const updatedUser = {
        ...currentUser,
        ...updates,
        bank_info: updates.bank_info
            ? {
                  ...currentUser.bank_info,
                  ...updates.bank_info,
              }
            : currentUser.bank_info,
    };

    users[index] = updatedUser;
    return updatedUser;
}

export function deleteMockUser(userId: string): boolean {
    const index = mockUsers.findIndex((u) => u.user_id === userId);
    if (index === -1) return false;
    mockUsers.splice(index, 1);
    return true;
}

export interface BonusClaimHistory {
    id: string;
    date: string;
    bonus_code: string;
    bonus_amount: number;
    status: 'CLAIMED' | 'PENDING' | 'EXPIRED' | 'REJECTED';
    currency: string;
}

export interface FetchBonusClaimParams {
    userId: string;
    page?: number;
    pageSize?: number;
    status?: string;
    dateFrom?: string;
    dateTo?: string;
}

export interface BonusClaimResponse {
    data: BonusClaimHistory[];
    totalRecords: number;
    page: number;
    pageSize: number;
}

export async function fetchBonusClaimHistory({
    userId,
    page = 1,
    pageSize = 10,
    status,
    dateFrom,
    dateTo,
}: FetchBonusClaimParams): Promise<BonusClaimResponse> {
    const params = new URLSearchParams({
        page: page.toString(),
        pageSize: pageSize.toString(),
    });

    if (status) params.append('status', status);
    if (dateFrom) params.append('dateFrom', dateFrom);
    if (dateTo) params.append('dateTo', dateTo);

    const res = await fetch(`/api/users/${userId}/bonus-claims?${params.toString()}`);

    if (!res.ok) {
        throw new Error('Failed to fetch bonus claim history');
    }

    return res.json();
}

export function generateMockBonusClaimHistory(
    userId: string,
    page: number = 1,
    pageSize: number = 10,
): BonusClaimResponse {
    const statuses = ['CLAIMED', 'PENDING', 'EXPIRED', 'REJECTED'] as const;
    const bonusCodes = [
        'WELCOME100',
        'DEPOSIT50',
        'RELOAD25',
        'WEEKEND75',
        'VIP200',
        'CASHBACK15',
        'LOYALTY50',
        'BIRTHDAY100',
        'HIGHROLLER500',
        'MONTHLY30',
    ];

    const totalRecords = 247;
    const startIndex = (page - 1) * pageSize;

    const data = Array.from({ length: Math.min(pageSize, totalRecords - startIndex) }, (_, i) => {
        const index = startIndex + i;
        const date = new Date(Date.now() - (index * 86400000 + Math.random() * 86400000));

        return {
            id: `bonus-${userId}-${index + 1}`,
            date: date.toISOString().split('T')[0],
            bonus_code: bonusCodes[index % bonusCodes.length],
            bonus_amount: Math.floor(Math.random() * 500) + 10,
            status: statuses[index % statuses.length],
            currency: 'USD',
        };
    });

    return {
        data,
        totalRecords,
        page,
        pageSize,
    };
}
