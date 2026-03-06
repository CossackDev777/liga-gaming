import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Bank } from '@/types/paymentTypes';

interface BankManagementModalState {
    isOpen: boolean;
    loading: boolean;
    error: string | null;
    isDirty: boolean;
    mode: 'add' | 'edit';
    bankData: Partial<Bank>;
    bankId?: string;
    tenantId: string;
}

const initialBankData: Partial<Bank> = {
    bank_name: '',
    bank_code: '',
    logo_url: '',
    status: 'active',
    currencies: [],
};

const initialState: BankManagementModalState = {
    isOpen: false,
    loading: false,
    error: null,
    isDirty: false,
    mode: 'add',
    bankData: initialBankData,
    bankId: undefined,
    tenantId: '',
};

const bankManagementModalSlice = createSlice({
    name: 'bankManagementModal',
    initialState,
    reducers: {
        openModal: (
            state,
            action: PayloadAction<{
                mode: 'add' | 'edit';
                bankData?: Partial<Bank>;
                bankId?: string;
                tenantId: string;
            }>,
        ) => {
            state.isOpen = true;
            state.mode = action.payload.mode;
            state.bankData = action.payload.bankData || initialBankData;
            state.bankId = action.payload.bankId;
            state.tenantId = action.payload.tenantId;
            state.isDirty = false;
            state.error = null;
        },
        closeModal: (state) => {
            state.isOpen = false;
            state.bankData = initialBankData;
            state.bankId = undefined;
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
        setBankData: (state, action: PayloadAction<Partial<Bank>>) => {
            state.bankData = action.payload;
        },
    },
});

export const { openModal, closeModal, setMode, setIsDirty, setLoading, setError, setBankData } =
    bankManagementModalSlice.actions;

export default bankManagementModalSlice.reducer;
