import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Withdrawal } from '@/types/paymentTypes';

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

export interface WithdrawalRequestFilterState extends BaseFilterState {
    searchTerm?: string;
    status?: 'pending' | 'approved' | 'rejected' | 'processing' | 'completed' | 'failed';
    checking?: boolean;
    date_from?: Date;
    date_to?: Date;
    currency?: string;
    search_username?: string;
    search_user_id?: string;
    search_reference?: string;
    search_device_id?: string;
    search_ip?: string;
    search_affiliate?: string;
    search_approved_by?: string;
    search_bank_account?: string;
    search_risk_flags?: string;
    user_id?: string;
    affiliate_code?: string;
    reference_number?: string;
    withdrawal_type?: string;
}

interface WithdrawalRequestState {
    withdrawals: Withdrawal[];
    loading: boolean;
    error: string | null;
    currentPage: number;
    totalPages: number;
    totalCount: number;
    pageSize: number;
    filters: WithdrawalRequestFilterState;
}

const initialState: WithdrawalRequestState = {
    withdrawals: [],
    loading: false,
    error: null,
    currentPage: 1,
    totalPages: 1,
    totalCount: 0,
    pageSize: 20,
    filters: {
        searchTerm: '',
        status: undefined,
        checking: undefined,
        date_from: undefined,
        date_to: undefined,
        currency: undefined,
        search_username: undefined,
        search_user_id: undefined,
        search_reference: undefined,
        search_device_id: undefined,
        search_ip: undefined,
        search_affiliate: undefined,
        search_approved_by: undefined,
        search_bank_account: undefined,
        search_risk_flags: undefined,
        user_id: undefined,
        affiliate_code: undefined,
        reference_number: undefined,
        withdrawal_type: undefined,
    },
};

const withdrawalRequestSlice = createSlice({
    name: 'withdrawalRequest',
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
        setFilters: (state, action: PayloadAction<WithdrawalRequestFilterState>) => {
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
        addWithdrawal: (state, action: PayloadAction<Withdrawal>) => {
            if (!state.withdrawals.find((w) => w.withdrawal_id === action.payload.withdrawal_id)) {
                state.withdrawals.unshift(action.payload);
                state.totalCount += 1;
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
    addWithdrawal,
} = withdrawalRequestSlice.actions;

export default withdrawalRequestSlice.reducer;
