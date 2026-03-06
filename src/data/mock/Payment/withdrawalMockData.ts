import { v4 as uuid } from 'uuid';

export interface Withdrawal {
    withdrawal_id: string;
    user_id: string;
    username: string;
    user_tags: string[];
    amount: number;
    currency: string;
    status: 'pending' | 'approved' | 'rejected' | 'processing' | 'completed' | 'failed';
    checking: boolean;
    withdrawal_type: string;
    created_at: number;
    updated_at: number;
    approved_by?: string;
    approved_at?: number;
    rejected_by?: string;
    rejected_at?: number;
    rejection_reason?: string;
    completed_at?: number;
    reference_number: string;
    external_reference?: string;
    merchant_account_id?: string;
    remark?: string;
    affiliate_code?: string;
    device_id?: string;
    ip_address?: string;
    risk_flags?: string[];
    risk_score?: number;
}

export interface DetailedWithdrawal extends Withdrawal {
    user: {
        user_id: string;
        username: string;
        email: string;
        phone_number: string;
        tags: string[];
        kyc_status: string;
        risk_score: number;
        registered_at: number;
        total_deposits: number;
        total_withdrawals: number;
    };
    gateway?: {
        gateway_id: string;
        gateway_name: string;
        provider: string;
        processing_time: string;
    };
    user_bank_account: {
        account_id: string;
        bank_name: string;
        account_number: string;
        account_name: string;
    };
    promotion_history: Array<{
        promotion_id: string;
        promotion_name: string;
        claim_date: number;
        bonus_amount: number;
        turnover_required: number;
        turnover_completed: number;
        status: 'active' | 'completed' | 'expired' | 'cancelled';
        expiry_date: number;
    }>;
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

export interface CreateWithdrawalParams {
    user_id: string;
    amount: number;
    currency: string;
    merchant_account_id: string;
    remark: string;
}

export interface UpdateWithdrawalParams {
    status?: 'approved' | 'rejected' | 'processing' | 'completed';
    checking?: boolean;
    remark?: string;
    rejection_reason?: string;
    transaction_reference?: string;
    merchant_account_id?: string;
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
const withdrawalTypes = ['manual', 'gateway', 'manual_admin'];
const bankNames = ['Chase Bank', 'Bank of America', 'Wells Fargo', 'Maybank', 'CIMB Bank'];
const affiliateCodes = ['AFF001', 'AFF002', 'AFF003', 'PARTNER01', 'REF123'];
const riskFlags = [
    'high_amount',
    'velocity',
    'suspicious_pattern',
    'multiple_devices',
    'vpn_usage',
];

function generateReferenceNumber(): string {
    const date = new Date();
    const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
    const sequence = Math.floor(Math.random() * 999) + 1;
    return `WD${dateStr}${sequence.toString().padStart(3, '0')}`;
}

function generateMockWithdrawal(tenantId: string, index: number): Withdrawal {
    const now = Math.floor(Date.now() / 1000);
    const createdDaysAgo = Math.floor(Math.random() * 30) + 1;
    const createdAt = now - createdDaysAgo * 86400;
    const status = statuses[index % statuses.length];
    const amount = Math.floor(Math.random() * 5000) + 100;
    const currency = currencies[index % currencies.length];
    const username = usernames[index % usernames.length];
    const tags = userTags[index % userTags.length];

    const withdrawal: Withdrawal = {
        withdrawal_id: `wd-${uuid()}`,
        user_id: `user-${uuid()}`,
        username: username,
        user_tags: tags,
        amount: amount,
        currency: currency,
        status: status,
        checking: Math.random() > 0.8,
        withdrawal_type: withdrawalTypes[index % withdrawalTypes.length],
        created_at: createdAt,
        updated_at: createdAt + Math.floor(Math.random() * 3600),
        reference_number: generateReferenceNumber(),
        affiliate_code:
            Math.random() > 0.7 ? affiliateCodes[index % affiliateCodes.length] : undefined,
        device_id: `dev-${Math.random().toString(36).slice(2, 8)}`,
        ip_address: `192.168.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
        risk_score: Math.floor(Math.random() * 100),
        risk_flags:
            Math.random() > 0.6
                ? [riskFlags[Math.floor(Math.random() * riskFlags.length)]]
                : undefined,
    };

    // Add status-specific fields
    if (['approved', 'processing', 'completed'].includes(status)) {
        withdrawal.approved_by = `admin_${Math.random().toString(36).slice(2, 6)}`;
        withdrawal.approved_at = createdAt + 1800;
        withdrawal.merchant_account_id = `ma-${uuid()}`;
    }

    if (status === 'rejected') {
        withdrawal.rejected_by = `admin_${Math.random().toString(36).slice(2, 6)}`;
        withdrawal.rejected_at = createdAt + 1800;
        withdrawal.rejection_reason = 'Insufficient verification documents';
    }

    if (status === 'completed') {
        withdrawal.completed_at = createdAt + 3600;
        withdrawal.external_reference = `BANK-TXN-${Math.random().toString(36).slice(2, 10).toUpperCase()}`;
    }

    if (Math.random() > 0.7) {
        withdrawal.remark = 'Regular withdrawal request';
    }

    return withdrawal;
}

function generateDetailedWithdrawal(withdrawal: Withdrawal): DetailedWithdrawal {
    const now = Math.floor(Date.now() / 1000);

    // Generate approval history based on the actual withdrawal status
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
                action: 'WITHDRAWAL_CREATED',
                status: 'pending',
                performed_by: 'system',
                performed_at: withdrawal.created_at,
                remark: 'Withdrawal request initiated',
            },
        ];

        // Add status progression based on actual withdrawal status
        if (['approved', 'processing', 'completed', 'rejected'].includes(withdrawal.status)) {
            if (withdrawal.status === 'rejected') {
                history.push({
                    action: 'WITHDRAWAL_REJECTED',
                    status: 'rejected',
                    performed_by: withdrawal.rejected_by || 'admin_system',
                    performed_at: withdrawal.rejected_at || withdrawal.created_at + 1800,
                    remark: withdrawal.rejection_reason || 'Insufficient verification documents',
                    device_info: {
                        device_id: `admin-dev-${Math.random().toString(36).slice(2, 8)}`,
                        ip_address: `10.0.0.${Math.floor(Math.random() * 255)}`,
                    },
                });
            } else {
                // For approved, processing, or completed - add approval step first
                history.push({
                    action: 'WITHDRAWAL_APPROVED',
                    status: 'approved',
                    performed_by: withdrawal.approved_by || 'admin_system',
                    performed_at: withdrawal.approved_at || withdrawal.created_at + 1800,
                    remark: 'Withdrawal approved after verification',
                    device_info: {
                        device_id: `admin-dev-${Math.random().toString(36).slice(2, 8)}`,
                        ip_address: `10.0.0.${Math.floor(Math.random() * 255)}`,
                    },
                });

                // If processing, add processing step
                if (['processing', 'completed'].includes(withdrawal.status)) {
                    history.push({
                        action: 'WITHDRAWAL_PROCESSING',
                        status: 'processing',
                        performed_by: 'system',
                        performed_at:
                            (withdrawal.approved_at || withdrawal.created_at + 1800) + 300,
                        remark: 'Payment processing initiated',
                        device_info: {
                            device_id: 'system',
                            ip_address: 'system',
                        },
                    });
                }

                // If completed, add completion step
                if (withdrawal.status === 'completed') {
                    history.push({
                        action: 'WITHDRAWAL_COMPLETED',
                        status: 'completed',
                        performed_by: 'system',
                        performed_at: withdrawal.completed_at || withdrawal.created_at + 3600,
                        remark: `Payment completed. Reference: ${withdrawal.external_reference || 'N/A'}`,
                        device_info: {
                            device_id: 'system',
                            ip_address: 'system',
                        },
                    });
                }
            }
        }

        return history;
    };

    return {
        ...withdrawal,
        user: {
            user_id: withdrawal.user_id,
            username: withdrawal.username,
            email: `${withdrawal.username}@example.com`,
            phone_number: `+1${Math.floor(Math.random() * 9000000000) + 1000000000}`,
            tags: withdrawal.user_tags,
            kyc_status: 'verified',
            risk_score: withdrawal.risk_score || 0,
            registered_at: withdrawal.created_at - Math.floor(Math.random() * 365) * 86400,
            total_deposits: Math.floor(Math.random() * 50000) + 10000,
            total_withdrawals: Math.floor(Math.random() * 30000) + 5000,
        },
        gateway:
            withdrawal.withdrawal_type === 'gateway'
                ? {
                      gateway_id: `gw-${Math.random().toString(36).slice(2, 8)}`,
                      gateway_name: 'Payment Gateway Pro',
                      provider: 'PaymentProvider Inc.',
                      processing_time: '2-5 business days',
                  }
                : undefined,
        user_bank_account: {
            account_id: `acc-${Math.random().toString(36).slice(2, 8)}`,
            bank_name: bankNames[Math.floor(Math.random() * bankNames.length)],
            account_number: (Math.floor(Math.random() * 9000000000) + 1000000000).toString(),
            account_name:
                withdrawal.username.charAt(0).toUpperCase() + withdrawal.username.slice(1),
        },
        promotion_history: [
            {
                promotion_id: `promo-${Math.random().toString(36).slice(2, 8)}`,
                promotion_name: '100% Welcome Bonus',
                claim_date: withdrawal.created_at - 86400,
                bonus_amount: 500,
                turnover_required: 10000,
                turnover_completed: 10000,
                status: 'completed',
                expiry_date: withdrawal.created_at + 30 * 86400,
            },
        ],
        affiliate: withdrawal.affiliate_code
            ? {
                  affiliate_id: `aff-${Math.random().toString(36).slice(2, 8)}`,
                  code: withdrawal.affiliate_code,
                  username: 'topaffiliate',
              }
            : undefined,
        device_info: {
            device_id: withdrawal.device_id || `dev-${Math.random().toString(36).slice(2, 8)}`,
            device_name: 'iPhone 15 Pro',
            browser_fingerprint: `fp-${Math.random().toString(36).slice(2, 10)}`,
            user_agent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)',
        },
        ip_location: {
            country: 'US',
            city: 'New York',
            is_vpn: Math.random() > 0.8,
        },
        approval_history: generateApprovalHistory(),
        timestamp: now,
        request_id: `req-${Math.random().toString(36).slice(2)}`,
    };
}

declare global {
    var mockWithdrawalsGlobal: Record<string, Withdrawal[]> | undefined;
}

if (!globalThis.mockWithdrawalsGlobal) {
    globalThis.mockWithdrawalsGlobal = {};
}

const mockWithdrawals = globalThis.mockWithdrawalsGlobal;

export function getMockWithdrawals(tenantId: string): Withdrawal[] {
    if (!mockWithdrawals[tenantId]) {
        console.log('Generating new withdrawals for tenant:', tenantId);
        mockWithdrawals[tenantId] = Array.from({ length: 50 }, (_, index) =>
            generateMockWithdrawal(tenantId, index),
        );
    }

    return mockWithdrawals[tenantId];
}

export function getMockWithdrawalById(
    tenantId: string,
    withdrawalId: string,
): DetailedWithdrawal | null {
    const withdrawals = getMockWithdrawals(tenantId);
    const withdrawal = withdrawals.find((w) => w.withdrawal_id === withdrawalId);

    if (!withdrawal) {
        return null;
    }

    return generateDetailedWithdrawal(withdrawal);
}

export function createMockWithdrawal(
    tenantId: string,
    withdrawalData: CreateWithdrawalParams,
): Withdrawal {
    const withdrawals = getMockWithdrawals(tenantId);
    const now = Math.floor(Date.now() / 1000);

    const newWithdrawal: Withdrawal = {
        withdrawal_id: `wd-${uuid()}`,
        user_id: withdrawalData.user_id,
        username: usernames[Math.floor(Math.random() * usernames.length)],
        user_tags: userTags[Math.floor(Math.random() * userTags.length)],
        amount: withdrawalData.amount,
        currency: withdrawalData.currency,
        status: 'approved', // Manual withdrawals are auto-approved
        checking: false,
        withdrawal_type: 'manual_admin',
        created_at: now,
        updated_at: now,
        reference_number: `ADMIN-${generateReferenceNumber()}`,
        merchant_account_id: withdrawalData.merchant_account_id,
        remark: withdrawalData.remark,
        approved_by: `admin_${Math.random().toString(36).slice(2, 6)}`,
        approved_at: now,
        device_id: `dev-${Math.random().toString(36).slice(2, 8)}`,
        ip_address: `10.0.0.${Math.floor(Math.random() * 255)}`,
        risk_score: Math.floor(Math.random() * 30), // Lower risk for admin withdrawals
    };

    withdrawals.push(newWithdrawal);
    return newWithdrawal;
}

export function updateMockWithdrawal(
    tenantId: string,
    withdrawalId: string,
    updates: UpdateWithdrawalParams,
): Withdrawal | null {
    const withdrawals = getMockWithdrawals(tenantId);
    const index = withdrawals.findIndex((w) => w.withdrawal_id === withdrawalId);

    if (index === -1) {
        return null;
    }

    const withdrawal = withdrawals[index];
    const now = Math.floor(Date.now() / 1000);

    // Apply updates
    const updatedWithdrawal = {
        ...withdrawal,
        ...updates,
        updated_at: now,
    };

    // Add status-specific fields
    if (updates.status === 'approved') {
        updatedWithdrawal.approved_by = `admin_${Math.random().toString(36).slice(2, 6)}`;
        updatedWithdrawal.approved_at = now;
        if (updates.merchant_account_id) {
            updatedWithdrawal.merchant_account_id = updates.merchant_account_id;
        }
    }

    if (updates.status === 'rejected') {
        updatedWithdrawal.rejected_by = `admin_${Math.random().toString(36).slice(2, 6)}`;
        updatedWithdrawal.rejected_at = now;
        if (updates.rejection_reason) {
            updatedWithdrawal.rejection_reason = updates.rejection_reason;
        }
    }

    if (updates.status === 'completed') {
        updatedWithdrawal.completed_at = now;
        if (updates.transaction_reference) {
            updatedWithdrawal.external_reference = updates.transaction_reference;
        }
    }

    withdrawals[index] = updatedWithdrawal;
    return updatedWithdrawal;
}
