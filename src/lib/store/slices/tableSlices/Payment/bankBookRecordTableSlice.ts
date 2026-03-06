import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { BankAccount } from '@/types/paymentTypes';

interface BankBookRecordState {
    accounts: BankAccount[];
    loading: boolean;
    error: string | null;
    currentPage: number;
    totalPages: number;
    totalCount: number;
    pageSize: number;
    searchTerm: string;
    sortBy: string;
    sortOrder: 'asc' | 'desc';
}

const initialState: BankBookRecordState = {
    accounts: [],
    loading: false,
    error: null,
    currentPage: 1,
    totalPages: 1,
    totalCount: 0,
    pageSize: 10,
    searchTerm: '',
    sortBy: 'current_balance',
    sortOrder: 'desc',
};

const bankBookRecordSlice = createSlice({
    name: 'bankBookRecord',
    initialState,
    reducers: {
        setLoading: (state, action: PayloadAction<boolean>) => {
            state.loading = action.payload;
        },
        setError: (state, action: PayloadAction<string | null>) => {
            state.error = action.payload;
        },
        setAccounts: (state, action: PayloadAction<BankAccount[]>) => {
            state.accounts = action.payload;
        },
        setPagination: (
            state,
            action: PayloadAction<{
                currentPage: number;
                totalPages: number;
                totalCount: number;
                pageSize?: number;
            }>,
        ) => {
            state.currentPage = action.payload.currentPage;
            state.totalPages = action.payload.totalPages;
            state.totalCount = action.payload.totalCount;
            if (action.payload.pageSize) {
                state.pageSize = action.payload.pageSize;
            }
        },
        setCurrentPage: (state, action: PayloadAction<number>) => {
            state.currentPage = action.payload;
        },
        setPageSize: (state, action: PayloadAction<number>) => {
            state.pageSize = action.payload;
            state.currentPage = 1;
        },
        setSearchTerm: (state, action: PayloadAction<string>) => {
            state.searchTerm = action.payload;
            state.currentPage = 1;
        },
        setSortBy: (state, action: PayloadAction<string>) => {
            state.sortBy = action.payload;
            state.currentPage = 1;
        },
        setSortOrder: (state, action: PayloadAction<'asc' | 'desc'>) => {
            state.sortOrder = action.payload;
            state.currentPage = 1;
        },
        clearFilters: (state) => {
            state.searchTerm = '';
            state.sortBy = 'current_balance';
            state.sortOrder = 'desc';
            state.currentPage = 1;
        },
    },
});

export const {
    setLoading,
    setError,
    setAccounts,
    setPagination,
    setCurrentPage,
    setPageSize,
    setSearchTerm,
    setSortBy,
    setSortOrder,
    clearFilters,
} = bankBookRecordSlice.actions;

export default bankBookRecordSlice.reducer;
