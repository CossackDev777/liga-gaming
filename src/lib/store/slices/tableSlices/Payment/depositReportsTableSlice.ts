import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Deposit } from '@/types/paymentTypes';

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

export interface DepositReportsFilterState extends BaseFilterState {
    searchTerm?: string;
    username?: string;
    date_from?: number;
    date_to?: number;
    currency?: string;
    deposit_type?: 'manual' | 'gateway' | 'crypto';
    search_reference?: string;
    search_username?: string;
    search_affiliate?: string;
    status?: 'pending' | 'approved' | 'rejected' | 'processing' | 'completed' | 'failed';
    gateway_id?: string;
    has_bonus?: boolean;
    sort_by?: string;
    sort_order?: 'asc' | 'desc';
}

interface DepositReportsState {
    deposits: Deposit[];
    loading: boolean;
    error: string | null;
    currentPage: number;
    totalPages: number;
    totalCount: number;
    pageSize: number;
    filters: DepositReportsFilterState;
}

const initialState: DepositReportsState = {
    deposits: [],
    loading: false,
    error: null,
    currentPage: 1,
    totalPages: 1,
    totalCount: 0,
    pageSize: 20,
    filters: {
        searchTerm: '',
        username: '',
        date_from: undefined,
        date_to: undefined,
        currency: undefined,
        deposit_type: undefined,
        search_reference: '',
        search_username: '',
        search_affiliate: '',
        status: undefined,
        gateway_id: undefined,
        has_bonus: undefined,
        sort_by: undefined,
        sort_order: undefined,
    },
};

const depositReportsSlice = createSlice({
    name: 'depositReports',
    initialState,
    reducers: {
        setDeposits: (state, action: PayloadAction<Deposit[]>) => {
            state.deposits = action.payload;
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
        setFilters: (state, action: PayloadAction<DepositReportsFilterState>) => {
            state.filters = { ...state.filters, ...action.payload };
            state.currentPage = 1;
        },
        clearFilters: (state) => {
            state.filters = { ...initialState.filters };
            state.currentPage = 1;
        },
        updateDeposit: (state, action: PayloadAction<Deposit>) => {
            const index = state.deposits.findIndex(
                (deposit) => deposit.deposit_id === action.payload.deposit_id,
            );
            if (index !== -1) {
                state.deposits[index] = action.payload;
            }
        },
    },
});

export const {
    setDeposits,
    setLoading,
    setError,
    setCurrentPage,
    setPageSize,
    setPagination,
    setSearchTerm,
    setFilters,
    clearFilters,
    updateDeposit,
} = depositReportsSlice.actions;

export default depositReportsSlice.reducer;
