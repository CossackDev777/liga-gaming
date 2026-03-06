import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Withdrawal } from '@/types/paymentTypes';

// Base filter state for compatibility with FilterWrapper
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

export interface WithdrawalReportsFilterState extends BaseFilterState {
    searchTerm?: string;
    affiliate_code?: string;
    username?: string;
    date_from?: Date;
    date_to?: Date;
    currency?: string;
    transaction_type?: string;
    approver?: string;
    bank_name?: string;
    account_name?: string;
    account_number?: string;
}

interface WithdrawalReportsState {
    withdrawals: Withdrawal[];
    loading: boolean;
    error: string | null;
    currentPage: number;
    totalPages: number;
    totalCount: number;
    pageSize: number;
    filters: WithdrawalReportsFilterState;
}

const initialState: WithdrawalReportsState = {
    withdrawals: [],
    loading: false,
    error: null,
    currentPage: 1,
    totalPages: 1,
    totalCount: 0,
    pageSize: 20,
    filters: {
        searchTerm: '',
        affiliate_code: '',
        username: '',
        date_from: undefined,
        date_to: undefined,
        currency: undefined,
        transaction_type: undefined,
        approver: '',
        bank_name: '',
        account_name: '',
        account_number: '',
    },
};

const withdrawalReportsSlice = createSlice({
    name: 'withdrawalReports',
    initialState,
    reducers: {
        setWithdrawals: (state, action: PayloadAction<Withdrawal[]>) => {
            state.withdrawals = action.payload;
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
        setFilters: (state, action: PayloadAction<WithdrawalReportsFilterState>) => {
            state.filters = { ...state.filters, ...action.payload };
            state.currentPage = 1;
        },
        clearFilters: (state) => {
            state.filters = { ...initialState.filters };
            state.currentPage = 1;
        },
        updateWithdrawal: (state, action: PayloadAction<Withdrawal>) => {
            const index = state.withdrawals.findIndex(
                (withdrawal) => withdrawal.withdrawal_id === action.payload.withdrawal_id,
            );
            if (index !== -1) {
                state.withdrawals[index] = action.payload;
            }
        },
    },
});

export const {
    setWithdrawals,
    setLoading,
    setError,
    setCurrentPage,
    setPageSize,
    setPagination,
    setSearchTerm,
    setFilters,
    clearFilters,
    updateWithdrawal,
} = withdrawalReportsSlice.actions;

export default withdrawalReportsSlice.reducer;
