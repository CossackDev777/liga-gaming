import { v4 as uuid } from 'uuid';

export interface Bank {
    bank_id: string;
    bank_code: string;
    bank_name: string;
    country: string;
    currency: string;
    logo_url: string;
    status: 'active' | 'inactive' | 'deleted';
    created_at: number;
    updated_at: number;
    deleted_at?: number;
    deleted_by?: string;
}

export interface CreateBankParams {
    bank_code: string;
    bank_name: string;
    country: string;
    currency: string;
    logo_url?: string;
}

export interface UpdateBankParams {
    bank_name?: string;
    status?: 'active' | 'inactive';
    logo_url?: string;
}

const initialBanks: Bank[] = [
    {
        bank_id: 'bank-550e8400-e29b',
        bank_code: 'KASIKORNBANK',
        bank_name: 'Kasikorn Bank',
        country: 'TH',
        currency: 'THB',
        logo_url: 'https://placehold.co/400',
        status: 'active',
        created_at: 1740000000,
        updated_at: 1742000000,
    },
    {
        bank_id: 'bank-660e8400-e29b',
        bank_code: 'SCB',
        bank_name: 'Siam Commercial Bank',
        country: 'TH',
        currency: 'THB',
        logo_url: 'https://placehold.co/400',
        status: 'active',
        created_at: 1740000000,
        updated_at: 1742000000,
    },
    {
        bank_id: 'bank-770e8400-e29b',
        bank_code: 'BANGKOK_BANK',
        bank_name: 'Bangkok Bank Public Company Limited',
        country: 'TH',
        currency: 'THB',
        logo_url: 'https://placehold.co/400',
        status: 'active',
        created_at: 1740000000,
        updated_at: 1742000000,
    },
    {
        bank_id: 'bank-880e8400-e29b',
        bank_code: 'KRUNGTHAI',
        bank_name: 'Krungthai Bank',
        country: 'TH',
        currency: 'THB',
        logo_url: 'https://placehold.co/400',
        status: 'active',
        created_at: 1740000000,
        updated_at: 1742000000,
    },
    {
        bank_id: 'bank-990e8400-e29b',
        bank_code: 'TMB',
        bank_name: 'TMB Bank',
        country: 'TH',
        currency: 'THB',
        logo_url: 'https://placehold.co/400',
        status: 'active',
        created_at: 1740000000,
        updated_at: 1742000000,
    },
    {
        bank_id: 'bank-aa0e8400-e29b',
        bank_code: 'MAYBANK',
        bank_name: 'Maybank',
        country: 'MY',
        currency: 'MYR',
        logo_url: 'https://placehold.co/400',
        status: 'active',
        created_at: 1740000000,
        updated_at: 1742000000,
    },
    {
        bank_id: 'bank-bb0e8400-e29b',
        bank_code: 'CIMB',
        bank_name: 'CIMB Bank',
        country: 'MY',
        currency: 'MYR',
        logo_url: 'https://placehold.co/400',
        status: 'active',
        created_at: 1740000000,
        updated_at: 1742000000,
    },
    {
        bank_id: 'bank-cc0e8400-e29b',
        bank_code: 'PUBLIC_BANK',
        bank_name: 'Public Bank',
        country: 'MY',
        currency: 'MYR',
        logo_url: 'https://placehold.co/400',
        status: 'active',
        created_at: 1740000000,
        updated_at: 1742000000,
    },
    {
        bank_id: 'bank-dd0e8400-e29b',
        bank_code: 'BPI',
        bank_name: 'Bank of the Philippine Islands',
        country: 'PH',
        currency: 'PHP',
        logo_url: 'https://placehold.co/400',
        status: 'active',
        created_at: 1740000000,
        updated_at: 1742000000,
    },
    {
        bank_id: 'bank-ee0e8400-e29b',
        bank_code: 'BDO',
        bank_name: 'Banco de Oro',
        country: 'PH',
        currency: 'PHP',
        logo_url: 'https://placehold.co/400',
        status: 'active',
        created_at: 1740000000,
        updated_at: 1742000000,
    },
    {
        bank_id: 'bank-ff0e8400-e29b',
        bank_code: 'METROBANK',
        bank_name: 'Metropolitan Bank & Trust Company',
        country: 'PH',
        currency: 'PHP',
        logo_url: 'https://placehold.co/400',
        status: 'active',
        created_at: 1740000000,
        updated_at: 1742000000,
    },
    {
        bank_id: 'bank-110e8400-e29b',
        bank_code: 'DBS',
        bank_name: 'DBS Bank',
        country: 'SG',
        currency: 'SGD',
        logo_url: 'https://placehold.co/400',
        status: 'active',
        created_at: 1740000000,
        updated_at: 1742000000,
    },
    {
        bank_id: 'bank-220e8400-e29b',
        bank_code: 'OCBC',
        bank_name: 'OCBC Bank',
        country: 'SG',
        currency: 'SGD',
        logo_url: 'https://placehold.co/400',
        status: 'inactive',
        created_at: 1740000000,
        updated_at: 1742000000,
    },
];

declare global {
    var mockBanksGlobal: Bank[] | undefined;
}

if (!globalThis.mockBanksGlobal) {
    globalThis.mockBanksGlobal = [...initialBanks];
}

const mockBanks = globalThis.mockBanksGlobal;

export function getMockBanks(): Bank[] {
    return mockBanks;
}

export function getMockBankById(bankId: string): Bank | null {
    return mockBanks.find((b) => b.bank_id === bankId) || null;
}

export function createMockBank(bankData: CreateBankParams): Bank {
    const now = Math.floor(Date.now() / 1000);

    const existingBank = mockBanks.find(
        (b) => b.bank_code.toUpperCase() === bankData.bank_code.toUpperCase(),
    );
    if (existingBank) {
        throw new Error('BANK_CODE_EXISTS');
    }

    if (bankData.bank_code.length < 3 || bankData.bank_code.length > 50) {
        throw new Error('INVALID_BANK_CODE');
    }

    if (!/^[A-Z0-9_]+$/.test(bankData.bank_code.toUpperCase())) {
        throw new Error('INVALID_BANK_CODE');
    }

    if (!bankData.bank_name || bankData.bank_name.length > 200) {
        throw new Error('INVALID_BANK_NAME');
    }

    if (!/^[A-Z]{2}$/.test(bankData.country)) {
        throw new Error('INVALID_COUNTRY');
    }

    if (!/^[A-Z]{3}$/.test(bankData.currency)) {
        throw new Error('INVALID_CURRENCY');
    }

    const newBank: Bank = {
        bank_id: `bank-${uuid()}`,
        bank_code: bankData.bank_code.toUpperCase(),
        bank_name: bankData.bank_name,
        country: bankData.country.toUpperCase(),
        currency: bankData.currency.toUpperCase(),
        logo_url: bankData.logo_url || `https://placehold.co/400`,
        status: 'active',
        created_at: now,
        updated_at: now,
    };

    mockBanks.push(newBank);
    return newBank;
}

export function updateMockBank(bankId: string, updates: UpdateBankParams): Bank | null {
    const index = mockBanks.findIndex((b) => b.bank_id === bankId);

    if (index === -1) {
        return null;
    }

    const bank = mockBanks[index];
    const now = Math.floor(Date.now() / 1000);

    if (updates.bank_name && updates.bank_name.length > 200) {
        throw new Error('INVALID_BANK_NAME');
    }

    if (updates.status && !['active', 'inactive'].includes(updates.status)) {
        throw new Error('INVALID_STATUS');
    }

    const updatedBank: Bank = {
        ...bank,
        ...(updates.bank_name && { bank_name: updates.bank_name }),
        ...(updates.status && { status: updates.status }),
        ...(updates.logo_url && { logo_url: updates.logo_url }),
        updated_at: now,
    };

    mockBanks[index] = updatedBank;
    return updatedBank;
}

export function deleteMockBank(bankId: string, adminUserId: string = 'admin@tenant.com'): boolean {
    const index = mockBanks.findIndex((b) => b.bank_id === bankId);

    if (index === -1) {
        return false;
    }

    const bank = mockBanks[index];
    const now = Math.floor(Date.now() / 1000);

    mockBanks[index] = {
        ...bank,
        status: 'deleted',
        updated_at: now,
        deleted_at: now,
        deleted_by: adminUserId,
    };

    return true;
}
