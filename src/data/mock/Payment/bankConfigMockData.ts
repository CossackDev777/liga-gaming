import { v4 as uuid } from 'uuid';

export interface MerchantAccount {
    account_id: string;
    bank_id: string;
    bank_code: string;
    bank_name: string;
    account_number: string;
    account_name: string;
    type: 'deposit' | 'withdrawal';
    currency: string;
    status: 'active' | 'closed' | 'capped';
    daily_limit: number;
    daily_deposited: number;
    monthly_limit: number;
    monthly_deposited: number;
    qr_code: {
        enabled: boolean;
        qr_url?: string;
    };
    created_at: number;
    updated_at: number;
}

export interface CreateMerchantAccountParams {
    bank_id: string;
    account_number: string;
    account_name: string;
    type: 'deposit' | 'withdrawal';
    daily_limit: number;
    monthly_limit: number;
    qr_enabled?: boolean;
    qr_image_url?: string;
}

export interface UpdateMerchantAccountParams {
    status?: 'active' | 'closed' | 'capped';
    account_name?: string;
    account_number?: string;
    bank_id?: string;
    type?: 'deposit' | 'withdrawal';
    daily_limit?: number;
    monthly_limit?: number;
    qr_enabled?: boolean;
    qr_image_url?: string;
}

const bankData = [
    {
        bank_id: 'bank-550e8400-e29b',
        bank_code: 'KASIKORNBANK',
        bank_name: 'Kasikorn Bank',
        currency: 'THB',
    },
    {
        bank_id: 'bank-660e8400-e29b',
        bank_code: 'SCB',
        bank_name: 'Siam Commercial Bank',
        currency: 'THB',
    },
    { bank_id: 'bank-770e8400-e29b', bank_code: 'BBL', bank_name: 'Bangkok Bank', currency: 'THB' },
    {
        bank_id: 'bank-880e8400-e29b',
        bank_code: 'KRUNGTHAI',
        bank_name: 'Krungthai Bank',
        currency: 'THB',
    },

    { bank_id: 'bank-aa0e8400-e29b', bank_code: 'MAYBANK', bank_name: 'Maybank', currency: 'MYR' },
    { bank_id: 'bank-bb0e8400-e29b', bank_code: 'CIMB', bank_name: 'CIMB Bank', currency: 'MYR' },
    { bank_id: 'bank-cc0e8400-e29b', bank_code: 'PBB', bank_name: 'Public Bank', currency: 'MYR' },

    { bank_id: 'bank-dd0e8400-e29b', bank_code: 'CHASE', bank_name: 'Chase Bank', currency: 'USD' },
    {
        bank_id: 'bank-ee0e8400-e29b',
        bank_code: 'BOA',
        bank_name: 'Bank of America',
        currency: 'USD',
    },
    {
        bank_id: 'bank-ff0e8400-e29b',
        bank_code: 'WELLS',
        bank_name: 'Wells Fargo',
        currency: 'USD',
    },

    { bank_id: 'bank-110e8400-e29b', bank_code: 'HSBC', bank_name: 'HSBC', currency: 'EUR' },
    {
        bank_id: 'bank-220e8400-e29b',
        bank_code: 'BARCLAYS',
        bank_name: 'Barclays',
        currency: 'EUR',
    },
];

const accountNames = [
    'Company Holdings Ltd',
    'Liga Gaming Co., Ltd.',
    'Payment Solutions Inc.',
    'Merchant Services Corp.',
    'Digital Payments Ltd.',
];

function generateMockMerchantAccount(tenantId: string, index: number): MerchantAccount {
    const now = Math.floor(Date.now() / 1000);
    const createdDaysAgo = Math.floor(Math.random() * 90) + 1;
    const createdAt = now - createdDaysAgo * 86400;
    const bank = bankData[index % bankData.length];
    const type: 'deposit' | 'withdrawal' = index % 3 === 0 ? 'withdrawal' : 'deposit';

    const dailyLimit =
        type === 'deposit'
            ? Math.floor(Math.random() * 5000000) + 1000000
            : Math.floor(Math.random() * 2000000) + 500000;

    const monthlyLimit = dailyLimit * 20;
    const dailyDeposited = Math.floor(Math.random() * dailyLimit * 0.8);
    const monthlyDeposited = Math.floor(Math.random() * monthlyLimit * 0.6);

    let status: 'active' | 'closed' | 'capped' = 'active';
    if (index % 10 === 0) status = 'closed';
    else if (dailyDeposited >= dailyLimit) status = 'capped';

    const qrEnabled = type === 'deposit' && Math.random() > 0.3;

    return {
        account_id: `acc-${uuid()}`,
        bank_id: bank.bank_id,
        bank_code: bank.bank_code,
        bank_name: bank.bank_name,
        account_number: (1000000000 + Math.floor(Math.random() * 9000000000)).toString(),
        account_name: accountNames[index % accountNames.length],
        type,
        currency: bank.currency,
        status,
        daily_limit: dailyLimit,
        daily_deposited: dailyDeposited,
        monthly_limit: monthlyLimit,
        monthly_deposited: monthlyDeposited,
        qr_code: {
            enabled: qrEnabled,
            qr_url: qrEnabled ? `https://cdn.example.com/qr/${uuid()}.png` : undefined,
        },
        created_at: createdAt,
        updated_at: createdAt + Math.floor(Math.random() * 86400),
    };
}

declare global {
    var mockMerchantAccountsGlobal: Record<string, MerchantAccount[]> | undefined;
}

if (!globalThis.mockMerchantAccountsGlobal) {
    globalThis.mockMerchantAccountsGlobal = {};
}

const mockMerchantAccounts = globalThis.mockMerchantAccountsGlobal;

export function getMockMerchantAccounts(tenantId: string): MerchantAccount[] {
    if (!mockMerchantAccounts[tenantId]) {
        console.log('Generating new merchant accounts for tenant:', tenantId);
        mockMerchantAccounts[tenantId] = Array.from({ length: 15 }, (_, index) =>
            generateMockMerchantAccount(tenantId, index),
        );
    }

    return mockMerchantAccounts[tenantId];
}

export function getMockMerchantAccountById(
    tenantId: string,
    accountId: string,
): MerchantAccount | null {
    const accounts = getMockMerchantAccounts(tenantId);
    return accounts.find((a) => a.account_id === accountId) || null;
}

export function createMockMerchantAccount(
    tenantId: string,
    accountData: CreateMerchantAccountParams,
): MerchantAccount {
    const accounts = getMockMerchantAccounts(tenantId);
    const now = Math.floor(Date.now() / 1000);

    const bank = bankData.find((b) => b.bank_id === accountData.bank_id);
    if (!bank) {
        throw new Error('BANK_NOT_FOUND');
    }

    const existingAccount = accounts.find((a) => a.account_number === accountData.account_number);
    if (existingAccount) {
        throw new Error('ACCOUNT_EXISTS');
    }

    if (accountData.daily_limit <= 0) {
        throw new Error('INVALID_LIMITS');
    }
    if (accountData.monthly_limit <= accountData.daily_limit) {
        throw new Error('INVALID_LIMITS');
    }

    if (accountData.qr_enabled && !accountData.qr_image_url) {
        throw new Error('QR_IMAGE_REQUIRED');
    }

    const newAccount: MerchantAccount = {
        account_id: `acc-${uuid()}`,
        bank_id: accountData.bank_id,
        bank_code: bank.bank_code,
        bank_name: bank.bank_name,
        account_number: accountData.account_number,
        account_name: accountData.account_name,
        type: accountData.type,
        currency: bank.currency,
        status: 'active',
        daily_limit: accountData.daily_limit,
        daily_deposited: 0,
        monthly_limit: accountData.monthly_limit,
        monthly_deposited: 0,
        qr_code: {
            enabled: accountData.qr_enabled || false,
            qr_url: accountData.qr_enabled ? accountData.qr_image_url : undefined,
        },
        created_at: now,
        updated_at: now,
    };

    accounts.push(newAccount);
    return newAccount;
}

export function updateMockMerchantAccount(
    tenantId: string,
    accountId: string,
    updates: UpdateMerchantAccountParams,
): MerchantAccount | null {
    const accounts = getMockMerchantAccounts(tenantId);
    const index = accounts.findIndex((a) => a.account_id === accountId);

    if (index === -1) {
        return null;
    }

    const account = accounts[index];
    const now = Math.floor(Date.now() / 1000);

    if (updates.qr_enabled && !updates.qr_image_url && !account.qr_code.qr_url) {
        throw new Error('QR_IMAGE_REQUIRED');
    }

    if (updates.daily_limit !== undefined && updates.daily_limit <= 0) {
        throw new Error('INVALID_LIMITS');
    }
    if (updates.monthly_limit !== undefined && updates.daily_limit !== undefined) {
        if (updates.monthly_limit <= updates.daily_limit) {
            throw new Error('INVALID_LIMITS');
        }
    }

    if (updates.account_number && updates.account_number !== account.account_number) {
        const existingAccount = accounts.find(
            (a) => a.account_number === updates.account_number && a.account_id !== accountId,
        );
        if (existingAccount) {
            throw new Error('ACCOUNT_EXISTS');
        }
    }

    let bankUpdate = {};
    if (updates.bank_id && updates.bank_id !== account.bank_id) {
        const bank = bankData.find((b) => b.bank_id === updates.bank_id);
        if (!bank) {
            throw new Error('BANK_NOT_FOUND');
        }
        bankUpdate = {
            bank_id: bank.bank_id,
            bank_code: bank.bank_code,
            bank_name: bank.bank_name,
            currency: bank.currency,
        };
    }

    const updatedAccount: MerchantAccount = {
        ...account,
        ...bankUpdate,
        ...(updates.account_name && { account_name: updates.account_name }),
        ...(updates.account_number && { account_number: updates.account_number }),
        ...(updates.type && { type: updates.type }),
        ...(updates.status && { status: updates.status }),
        ...(updates.daily_limit !== undefined && { daily_limit: updates.daily_limit }),
        ...(updates.monthly_limit !== undefined && { monthly_limit: updates.monthly_limit }),
        qr_code: {
            enabled:
                updates.qr_enabled !== undefined ? updates.qr_enabled : account.qr_code.enabled,
            qr_url:
                updates.qr_enabled === false
                    ? undefined
                    : updates.qr_image_url || account.qr_code.qr_url,
        },
        updated_at: now,
    };

    accounts[index] = updatedAccount;
    return updatedAccount;
}
