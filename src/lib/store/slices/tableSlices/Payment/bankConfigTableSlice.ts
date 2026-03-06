import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { MerchantBankAccount } from '@/types/paymentTypes';

interface BaseFilterState {
    searchTerm?: string;
    [key: string]:
        | string
        | number
        | boolean
        | Date
        | string[]
        | Record<string, boolean>
        | null
        | undefined;
}

export interface BankConfigFilterState extends BaseFilterState {
    searchTerm?: string;
    status?: 'all' | 'active' | 'closed' | 'capped';
    type?: 'all' | 'deposit' | 'withdrawal';
    currency?: string;
    bank_id?: string;
}

interface BankConfigState {
    accounts: MerchantBankAccount[];
    loading: boolean;
    error: string | null;
    currentPage: number;
    totalPages: number;
    totalCount: number;
    pageSize: number;
    filters: BankConfigFilterState;
}

const initialState: BankConfigState = {
    accounts: [],
    loading: false,
    error: null,
    currentPage: 1,
    totalPages: 1,
    totalCount: 0,
    pageSize: 20,
    filters: {
        searchTerm: '',
        status: undefined,
        type: undefined,
        currency: undefined,
        bank_id: undefined,
    },
};

const bankConfigTableSlice = createSlice({
    name: 'bankConfig',
    initialState,
    reducers: {
        setAccounts: (state, action: PayloadAction<MerchantBankAccount[]>) => {
            state.accounts = action.payload;
        },
        setLoading: (state, action: PayloadAction<boolean>) => {
            state.loading = action.payload;
        },
        setError: (state, action: PayloadAction<string | null>) => {
            state.error = action.payload;
        },
        setCurrentPage: (state, action: PayloadAction<number>) => {
            state.currentPage = action.payload;
        },
        setPageSize: (state, action: PayloadAction<number>) => {
            state.pageSize = action.payload;
            state.currentPage = 1;
        },
        setPagination: (
            state,
            action: PayloadAction<{
                currentPage: number;
                totalPages: number;
                totalCount: number;
            }>,
        ) => {
            state.currentPage = action.payload.currentPage;
            state.totalPages = action.payload.totalPages;
            state.totalCount = action.payload.totalCount;
        },
        setSearchTerm: (state, action: PayloadAction<string>) => {
            state.filters.searchTerm = action.payload;
            state.currentPage = 1;
        },
        setFilters: (state, action: PayloadAction<BankConfigFilterState>) => {
            state.filters = { ...state.filters, ...action.payload };
            state.currentPage = 1;
        },
        clearFilters: (state) => {
            state.filters = { ...initialState.filters };
            state.currentPage = 1;
        },
        updateAccount: (state, action: PayloadAction<MerchantBankAccount>) => {
            const index = state.accounts.findIndex(
                (account) => account.account_id === action.payload.account_id,
            );
            if (index !== -1) {
                state.accounts[index] = action.payload;
            }
        },
        addAccount: (state, action: PayloadAction<MerchantBankAccount>) => {
            if (!state.accounts.find((a) => a.account_id === action.payload.account_id)) {
                state.accounts.unshift(action.payload);
                state.totalCount += 1;
            }
        },
        removeAccount: (state, action: PayloadAction<string>) => {
            state.accounts = state.accounts.filter(
                (account) => account.account_id !== action.payload,
            );
            state.totalCount = Math.max(0, state.totalCount - 1);
        },
    },
});

export const {
    setAccounts,
    setLoading,
    setError,
    setCurrentPage,
    setPageSize,
    setPagination,
    setSearchTerm,
    setFilters,
    clearFilters,
    updateAccount,
    addAccount,
    removeAccount,
} = bankConfigTableSlice.actions;

export default bankConfigTableSlice.reducer;
