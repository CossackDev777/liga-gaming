import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { MerchantBankAccount } from '@/types/paymentTypes';

interface BankConfigModalState {
    isOpen: boolean;
    loading: boolean;
    error: string | null;
    isDirty: boolean;
    mode: 'add' | 'edit';
    accountData: Partial<MerchantBankAccount>;
    accountId?: string;
    tenantId: string;
}

const initialAccountData: Partial<MerchantBankAccount> = {
    bank_name: '',
    bank_code: '',
    bank_id: '',
    account_number: '',
    account_name: '',
    type: 'deposit',
    currency: '',
    status: 'active',
    daily_limit: 0,
    monthly_limit: 0,
    daily_deposited: 0,
    monthly_deposited: 0,
    qr_code: {
        enabled: false,
        qr_url: undefined,
    },
};

const initialState: BankConfigModalState = {
    isOpen: false,
    loading: false,
    error: null,
    isDirty: false,
    mode: 'add',
    accountData: initialAccountData,
    accountId: undefined,
    tenantId: '',
};

const bankConfigModalSlice = createSlice({
    name: 'bankConfigModal',
    initialState,
    reducers: {
        openModal: (
            state,
            action: PayloadAction<{
                mode: 'add' | 'edit';
                accountData?: Partial<MerchantBankAccount>;
                accountId?: string;
                tenantId: string;
            }>,
        ) => {
            state.isOpen = true;
            state.mode = action.payload.mode;
            state.accountData = action.payload.accountData || initialAccountData;
            state.accountId = action.payload.accountId;
            state.tenantId = action.payload.tenantId;
            state.isDirty = false;
            state.error = null;
        },
        closeModal: (state) => {
            state.isOpen = false;
            state.accountData = initialAccountData;
            state.accountId = undefined;
            state.isDirty = false;
            state.error = null;
        },
        setMode: (state, action: PayloadAction<'add' | 'edit'>) => {
            state.mode = action.payload;
        },
        setIsDirty: (state, action: PayloadAction<boolean>) => {
            state.isDirty = action.payload;
        },
        setLoading: (state, action: PayloadAction<boolean>) => {
            state.loading = action.payload;
        },
        setError: (state, action: PayloadAction<string | null>) => {
            state.error = action.payload;
        },
        setAccountData: (state, action: PayloadAction<Partial<MerchantBankAccount>>) => {
            state.accountData = action.payload;
        },
    },
});

export const { openModal, closeModal, setMode, setIsDirty, setLoading, setError, setAccountData } =
    bankConfigModalSlice.actions;

export default bankConfigModalSlice.reducer;
