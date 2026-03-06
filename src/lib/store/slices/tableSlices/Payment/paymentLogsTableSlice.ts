import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { AuditLogEntry } from '@/data/api/Payment/paymentLogsTable';

export interface PaymentLogsFilterState {
    searchTerm: string;
    action_type?: string;
    resource_type?: string;
    user_id?: string;
    date_from?: number;
    date_to?: number;
    ip_address?: string;
}

export const defaultPaymentLogsFilterState: PaymentLogsFilterState = {
    searchTerm: '',
    action_type: undefined,
    resource_type: undefined,
    user_id: undefined,
    date_from: undefined,
    date_to: undefined,
    ip_address: undefined,
};

interface PaymentLogsState {
    logs: AuditLogEntry[];
    loading: boolean;
    error: string | null;
    currentPage: number;
    totalPages: number;
    totalCount: number;
    pageSize: number;
    searchTerm: string;
    filters: PaymentLogsFilterState;
}

const initialState: PaymentLogsState = {
    logs: [],
    loading: false,
    error: null,
    currentPage: 1,
    totalPages: 1,
    totalCount: 0,
    pageSize: 10,
    searchTerm: '',
    filters: defaultPaymentLogsFilterState,
};

const paymentLogsSlice = createSlice({
    name: 'paymentLogs',
    initialState,
    reducers: {
        setLoading: (state, action: PayloadAction<boolean>) => {
            state.loading = action.payload;
        },
        setError: (state, action: PayloadAction<string | null>) => {
            state.error = action.payload;
        },
        setLogs: (state, action: PayloadAction<AuditLogEntry[]>) => {
            state.logs = action.payload;
        },
        updateLogRemark: (state, action: PayloadAction<{ auditId: string; remark: string }>) => {
            const index = state.logs.findIndex((log) => log.audit_id === action.payload.auditId);
            if (index !== -1) {
                state.logs[index] = {
                    ...state.logs[index],
                    admin_remark: action.payload.remark,
                };
            }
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
        setFilters: (state, action: PayloadAction<PaymentLogsFilterState>) => {
            state.filters = action.payload;
            state.searchTerm = action.payload.searchTerm;
            state.currentPage = 1;
        },
        clearFilters: (state) => {
            state.filters = defaultPaymentLogsFilterState;
            state.searchTerm = '';
            state.currentPage = 1;
        },
    },
});

export const {
    setLoading,
    setError,
    setLogs,
    updateLogRemark,
    setPagination,
    setCurrentPage,
    setPageSize,
    setSearchTerm,
    setFilters,
    clearFilters,
} = paymentLogsSlice.actions;

export default paymentLogsSlice.reducer;
