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

export interface DepositRequestFilterState extends BaseFilterState {
    searchTerm?: string;
    status?: 'pending' | 'approved' | 'rejected' | 'processing' | 'completed' | 'failed';
    checking?: boolean;
    date_from?: number;
    date_to?: number;
    currency?: string;
    search_username?: string;
    search_user_id?: string;
    search_reference?: string;
    search_device_id?: string;
    search_ip?: string;
    search_affiliate?: string;
    search_approved_by?: string;
    search_bank_account?: string;
    user_id?: string;
    affiliate_code?: string;
    gateway_id?: string;
    deposit_type?: 'manual' | 'gateway' | 'crypto';
    sort_by?: string;
    sort_order?: 'asc' | 'desc';
    depositStatuses?: Record<string, boolean>;
}

interface DepositRequestState {
    deposits: Deposit[];
    loading: boolean;
    error: string | null;
    currentPage: number;
    totalPages: number;
    totalCount: number;
    pageSize: number;
    filters: DepositRequestFilterState;
}

const initialState: DepositRequestState = {
    deposits: [],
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
        user_id: undefined,
        affiliate_code: undefined,
        gateway_id: undefined,
        deposit_type: undefined,
        sort_by: undefined,
        sort_order: undefined,
        depositStatuses: undefined,
    },
};

const depositRequestSlice = createSlice({
    name: 'depositRequest',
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
        setFilters: (state, action: PayloadAction<DepositRequestFilterState>) => {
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
        addDeposit: (state, action: PayloadAction<Deposit>) => {
            if (!state.deposits.find((d) => d.deposit_id === action.payload.deposit_id)) {
                state.deposits.unshift(action.payload);
                state.totalCount += 1;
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
    addDeposit,
} = depositRequestSlice.actions;

export default depositRequestSlice.reducer;
