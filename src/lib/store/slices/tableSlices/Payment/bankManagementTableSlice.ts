import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Bank } from '@/types/paymentTypes';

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

export interface BankManagementFilterState extends BaseFilterState {
    searchTerm?: string;
    status?: 'all' | 'active' | 'inactive';
    country?: string;
    currency?: string;
}

interface BankManagementState {
    banks: Bank[];
    loading: boolean;
    error: string | null;
    currentPage: number;
    totalPages: number;
    totalCount: number;
    pageSize: number;
    filters: BankManagementFilterState;
}

const initialState: BankManagementState = {
    banks: [],
    loading: false,
    error: null,
    currentPage: 1,
    totalPages: 1,
    totalCount: 0,
    pageSize: 20,
    filters: {
        searchTerm: '',
        status: undefined,
        country: undefined,
        currency: undefined,
    },
};

const bankManagementTableSlice = createSlice({
    name: 'bankManagement',
    initialState,
    reducers: {
        setBanks: (state, action: PayloadAction<Bank[]>) => {
            state.banks = action.payload;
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
        setFilters: (state, action: PayloadAction<BankManagementFilterState>) => {
            state.filters = { ...state.filters, ...action.payload };
            state.currentPage = 1;
        },
        clearFilters: (state) => {
            state.filters = { ...initialState.filters };
            state.currentPage = 1;
        },
        updateBank: (state, action: PayloadAction<Bank>) => {
            const index = state.banks.findIndex((bank) => bank.bank_id === action.payload.bank_id);
            if (index !== -1) {
                state.banks[index] = action.payload;
            }
        },
        toggleBankStatus: (state, action: PayloadAction<{ bankId: string; status: string }>) => {
            const index = state.banks.findIndex((bank) => bank.bank_id === action.payload.bankId);
            if (index !== -1) {
                // Update status in place - works with both uppercase and lowercase
                state.banks[index] = {
                    ...state.banks[index],
                    status: action.payload.status as Bank['status'],
                };
            }
        },
        addBank: (state, action: PayloadAction<Bank>) => {
            if (!state.banks.find((b) => b.bank_id === action.payload.bank_id)) {
                state.banks.unshift(action.payload);
                state.totalCount += 1;
            }
        },
        removeBank: (state, action: PayloadAction<string>) => {
            state.banks = state.banks.filter((bank) => bank.bank_id !== action.payload);
            state.totalCount = Math.max(0, state.totalCount - 1);
        },
    },
});

export const {
    setBanks,
    setLoading,
    setError,
    setCurrentPage,
    setPageSize,
    setPagination,
    setSearchTerm,
    setFilters,
    clearFilters,
    updateBank,
    toggleBankStatus,
    addBank,
    removeBank,
} = bankManagementTableSlice.actions;

export default bankManagementTableSlice.reducer;
