import { v4 as uuid } from 'uuid';

export interface Deposit {
    deposit_id: string;
    user_id: string;
    username: string;
    user_tags: string[];
    amount: number;
    currency: string;
    status: 'pending' | 'approved' | 'rejected' | 'processing' | 'completed' | 'failed';
    checking: boolean;
    deposit_type: 'manual' | 'gateway' | 'crypto';
    has_bonus: boolean;
    created_at: number;
}

export interface DetailedDeposit extends Deposit {
    user: {
        user_id: string;
        username: string;
        email: string;
        phone_number: string;
        tags: string[];
        kyc_status: string;
        risk_score: number;
        registered_at: number;
    };
    updated_at: number;
    approved_by?: string;
    approved_at?: number;
    rejected_by?: string;
    rejected_at?: number;
    rejection_reason?: string;
    gateway?: {
        gateway_id: string;
        gateway_name: string;
        provider: string;
        type: string;
    };
    bank_account?: {
        account_id: string;
        bank_name: string;
        account_number: string;
        account_name: string;
        branch?: string;
    };
    promotion_details?: {
        promotion_id: string;
        promotion_name: string;
        bonus_type: string;
        bonus_amount: number;
        total_locked: number;
        turnover_multiplier: number;
        turnover_required: number;
        expiry_days: number;
        games_allowed: string[];
    };
    reference_number: string;
    receipt_url?: string;
    remark?: string;
    affiliate?: {
        affiliate_id: string;
        code: string;
        username: string;
    };
    device_info: {
        device_id: string;
        device_name: string;
        browser_fingerprint: string;
        user_agent: string;
    };
    ip_address: string;
    ip_location: {
        country: string;
        city: string;
        is_vpn: boolean;
    };
    approval_history: Array<{
        action: string;
        status: string;
        performed_by: string;
        performed_at: number;
        remark: string;
        device_info?: {
            device_id: string;
            ip_address: string;
        };
    }>;
    timestamp: number;
    request_id: string;
}

export interface CreateDepositParams {
    user_id: string;
    amount: number;
    currency: string;
    remark: string;
    bonus_code?: string;
}

export interface UpdateDepositParams {
    status?: 'approved' | 'rejected';
    checking?: boolean;
    remark?: string;
    rejection_reason?: string;
}

const usernames = [
    'player123',
    'vipuser456',
    'gamerpro789',
    'luckystar',
    'highroller99',
    'casinofan88',
    'slotmaster',
    'pokerpro',
    'bettingking',
    'jackpotlover',
];

const userTags = [
    ['VIP', 'Verified'],
    ['Regular'],
    ['VIP'],
    ['High Roller', 'VIP'],
    ['Regular', 'Verified'],
    ['VIP', 'Premium'],
    ['Regular'],
    ['High Roller'],
    ['VIP', 'Verified', 'Premium'],
    ['Regular', 'Verified'],
];

const currencies = ['USD', 'EUR', 'GBP', 'MYR', 'THB'];
const statuses: Array<'pending' | 'approved' | 'rejected' | 'processing' | 'completed' | 'failed'> =
    ['pending', 'approved', 'rejected', 'processing', 'completed', 'failed'];
const depositTypes = ['manual', 'gateway', 'crypto'];
const bankNames = ['Chase Bank', 'Bank of America', 'Wells Fargo', 'Maybank', 'CIMB Bank'];
const affiliateCodes = ['AFF001', 'AFF002', 'AFF003', 'PARTNER01', 'REF123'];

function generateReferenceNumber(): string {
    const date = new Date();
    const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
    const sequence = Math.floor(Math.random() * 999) + 1;
    return `DEP${dateStr}${sequence.toString().padStart(3, '0')}`;
}

function generateMockDeposit(tenantId: string, index: number): Deposit {
    const now = Math.floor(Date.now() / 1000);
    const createdDaysAgo = Math.floor(Math.random() * 30) + 1;
    const createdAt = now - createdDaysAgo * 86400;
    const status = statuses[index % statuses.length];
    const amount = Math.floor(Math.random() * 5000) + 100;
    const currency = currencies[index % currencies.length];
    const username = usernames[index % usernames.length];
    const tags = userTags[index % userTags.length];

    return {
        deposit_id: `dep-${uuid()}`,
        user_id: `user-${uuid()}`,
        username: username,
        user_tags: tags,
        amount: amount,
        currency: currency,
        status: status,
        checking: Math.random() > 0.8,
        deposit_type: depositTypes[index % depositTypes.length] as 'manual' | 'gateway' | 'crypto',
        has_bonus: Math.random() > 0.6,
        created_at: createdAt,
    };
}

function generateDetailedDeposit(deposit: Deposit): DetailedDeposit {
    const now = Math.floor(Date.now() / 1000);

    const generateApprovalHistory = (): Array<{
        action: string;
        status: string;
        performed_by: string;
        performed_at: number;
        remark: string;
        device_info?: {
            device_id: string;
            ip_address: string;
        };
    }> => {
        const history: Array<{
            action: string;
            status: string;
            performed_by: string;
            performed_at: number;
            remark: string;
            device_info?: {
                device_id: string;
                ip_address: string;
            };
        }> = [
            {
                action: 'DEPOSIT_CREATED',
                status: 'pending',
                performed_by: 'system',
                performed_at: deposit.created_at,
                remark: 'Deposit initiated via gateway',
            },
        ];

        if (['approved', 'completed', 'rejected'].includes(deposit.status)) {
            if (deposit.status === 'rejected') {
                history.push({
                    action: 'DEPOSIT_REJECTED',
                    status: 'rejected',
                    performed_by: 'admin_john',
                    performed_at: deposit.created_at + 1800,
                    remark: 'Invalid receipt provided',
                    device_info: {
                        device_id: `admin-dev-${Math.random().toString(36).slice(2, 8)}`,
                        ip_address: `10.0.0.${Math.floor(Math.random() * 255)}`,
                    },
                });
            } else {
                if (deposit.checking) {
                    history.push({
                        action: 'STATUS_CHANGE',
                        status: 'checking',
                        performed_by: 'admin_john',
                        performed_at: deposit.created_at + 900,
                        remark: 'Checking gateway status',
                        device_info: {
                            device_id: `admin-dev-${Math.random().toString(36).slice(2, 8)}`,
                            ip_address: `10.0.0.${Math.floor(Math.random() * 255)}`,
                        },
                    });
                }

                history.push({
                    action: 'MANUAL_APPROVAL',
                    status: 'approved',
                    performed_by: 'admin_john',
                    performed_at: deposit.created_at + 1800,
                    remark: 'Gateway confirmation received',
                    device_info: {
                        device_id: `admin-dev-${Math.random().toString(36).slice(2, 8)}`,
                        ip_address: `10.0.0.${Math.floor(Math.random() * 255)}`,
                    },
                });
            }
        }

        return history;
    };

    return {
        ...deposit,
        user: {
            user_id: deposit.user_id,
            username: deposit.username,
            email: `${deposit.username}@example.com`,
            phone_number: `+1${Math.floor(Math.random() * 9000000000) + 1000000000}`,
            tags: deposit.user_tags,
            kyc_status: 'verified',
            risk_score: Math.floor(Math.random() * 100),
            registered_at: deposit.created_at - Math.floor(Math.random() * 365) * 86400,
        },
        updated_at: deposit.created_at + Math.floor(Math.random() * 3600),
        approved_by: ['approved', 'completed'].includes(deposit.status) ? 'admin_john' : undefined,
        approved_at: ['approved', 'completed'].includes(deposit.status)
            ? deposit.created_at + 1800
            : undefined,
        rejected_by: deposit.status === 'rejected' ? 'admin_john' : undefined,
        rejected_at: deposit.status === 'rejected' ? deposit.created_at + 1800 : undefined,
        rejection_reason: deposit.status === 'rejected' ? 'Invalid receipt provided' : undefined,
        gateway:
            deposit.deposit_type === 'gateway'
                ? {
                      gateway_id: `gw-${Math.random().toString(36).slice(2, 8)}`,
                      gateway_name: 'PaymentGatewayA',
                      provider: 'stripe',
                      type: 'fiat',
                  }
                : undefined,
        bank_account:
            deposit.deposit_type === 'manual'
                ? {
                      account_id: `acc-${Math.random().toString(36).slice(2, 8)}`,
                      bank_name: bankNames[Math.floor(Math.random() * bankNames.length)],
                      account_number: (
                          Math.floor(Math.random() * 9000000000) + 1000000000
                      ).toString(),
                      account_name:
                          deposit.username.charAt(0).toUpperCase() + deposit.username.slice(1),
                      branch: 'Main Branch',
                  }
                : undefined,
        promotion_details: deposit.has_bonus
            ? {
                  promotion_id: `promo-${Math.random().toString(36).slice(2, 8)}`,
                  promotion_name: '100% Welcome Bonus',
                  bonus_type: 'DEPOSIT',
                  bonus_amount: deposit.amount,
                  total_locked: deposit.amount * 2,
                  turnover_multiplier: 20,
                  turnover_required: deposit.amount * 2 * 20,
                  expiry_days: 30,
                  games_allowed: ['slots', 'live_casino'],
              }
            : undefined,
        reference_number: generateReferenceNumber(),
        receipt_url:
            deposit.deposit_type === 'manual'
                ? `https://example.com/receipts/${uuid()}.jpg`
                : undefined,
        remark: Math.random() > 0.7 ? 'Regular deposit request' : undefined,
        affiliate:
            Math.random() > 0.7
                ? {
                      affiliate_id: `aff-${Math.random().toString(36).slice(2, 8)}`,
                      code: affiliateCodes[Math.floor(Math.random() * affiliateCodes.length)],
                      username: 'topaffiliate',
                  }
                : undefined,
        device_info: {
            device_id: `dev-${Math.random().toString(36).slice(2, 8)}`,
            device_name: 'Samsung Galaxy S23',
            browser_fingerprint: `fp-${Math.random().toString(36).slice(2, 10)}`,
            user_agent: 'Mozilla/5.0...',
        },
        ip_address: `192.168.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
        ip_location: {
            country: 'TH',
            city: 'Bangkok',
            is_vpn: Math.random() > 0.8,
        },
        approval_history: generateApprovalHistory(),
        timestamp: now,
        request_id: `req-${Math.random().toString(36).slice(2)}`,
    };
}

declare global {
    var mockDepositsGlobal: Record<string, Deposit[]> | undefined;
}

if (!globalThis.mockDepositsGlobal) {
    globalThis.mockDepositsGlobal = {};
}

const mockDeposits = globalThis.mockDepositsGlobal;

export function getMockDeposits(tenantId: string): Deposit[] {
    if (!mockDeposits[tenantId]) {
        console.log('Generating new deposits for tenant:', tenantId);
        mockDeposits[tenantId] = Array.from({ length: 50 }, (_, index) =>
            generateMockDeposit(tenantId, index),
        );
    }

    return mockDeposits[tenantId];
}

export function getMockDepositById(tenantId: string, depositId: string): DetailedDeposit | null {
    const deposits = getMockDeposits(tenantId);
    const deposit = deposits.find((d) => d.deposit_id === depositId);

    if (!deposit) {
        return null;
    }

    const detailed = generateDetailedDeposit(deposit);

    if (mockDepositRemarks[depositId] !== undefined) {
        detailed.remark = mockDepositRemarks[depositId];
    }

    return detailed;
}

export function createMockDeposit(tenantId: string, depositData: CreateDepositParams): Deposit {
    const deposits = getMockDeposits(tenantId);
    const now = Math.floor(Date.now() / 1000);

    const newDeposit: Deposit = {
        deposit_id: `dep-${uuid()}`,
        user_id: depositData.user_id,
        username: usernames[Math.floor(Math.random() * usernames.length)],
        user_tags: userTags[Math.floor(Math.random() * userTags.length)],
        amount: depositData.amount,
        currency: depositData.currency,
        status: 'approved',
        checking: false,
        deposit_type: 'manual',
        has_bonus: !!depositData.bonus_code,
        created_at: now,
    };

    deposits.push(newDeposit);
    mockDeposits[tenantId] = deposits;
    return newDeposit;
}

declare global {
    var mockDepositRemarksGlobal: Record<string, string> | undefined;
}

if (!globalThis.mockDepositRemarksGlobal) {
    globalThis.mockDepositRemarksGlobal = {};
}

const mockDepositRemarks = globalThis.mockDepositRemarksGlobal;

export function updateMockDeposit(
    tenantId: string,
    depositId: string,
    updates: UpdateDepositParams,
): Deposit | null {
    const deposits = getMockDeposits(tenantId);
    const index = deposits.findIndex((d) => d.deposit_id === depositId);

    if (index === -1) {
        return null;
    }

    if (updates.remark !== undefined) {
        mockDepositRemarks[depositId] = updates.remark;
    }

    const deposit = deposits[index];
    const updatedDeposit = {
        ...deposit,
        ...(updates.status && { status: updates.status }),
        ...(updates.checking !== undefined && { checking: updates.checking }),
    };

    deposits[index] = updatedDeposit;
    mockDeposits[tenantId] = deposits;

    return updatedDeposit;
}
