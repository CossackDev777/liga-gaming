import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { PaymentGateway } from '@/types/paymentTypes';
import {
    GatewayFilterState,
    defaultGatewayFilterState,
} from '@/components/Sheet/payment/gatewayFilterPanel';

interface GatewayState {
    gateways: PaymentGateway[];
    loading: boolean;
    error: string | null;
    currentPage: number;
    totalPages: number;
    totalCount: number;
    pageSize: number;
    searchTerm: string;
    filters: GatewayFilterState;
}

const initialState: GatewayState = {
    gateways: [],
    loading: false,
    error: null,
    currentPage: 1,
    totalPages: 1,
    totalCount: 0,
    pageSize: 10,
    searchTerm: '',
    filters: defaultGatewayFilterState,
};

const gatewaySlice = createSlice({
    name: 'gateway',
    initialState,
    reducers: {
        setLoading: (state, action: PayloadAction<boolean>) => {
            state.loading = action.payload;
        },
        setError: (state, action: PayloadAction<string | null>) => {
            state.error = action.payload;
        },
        setGateways: (state, action: PayloadAction<PaymentGateway[]>) => {
            state.gateways = action.payload;
        },
        addGateway: (state, action: PayloadAction<PaymentGateway>) => {
            state.gateways.unshift(action.payload);
            state.totalCount += 1;
        },
        updateGateway: (state, action: PayloadAction<PaymentGateway>) => {
            const index = state.gateways.findIndex(
                (gateway) => gateway.gateway_id === action.payload.gateway_id,
            );
            if (index !== -1) {
                state.gateways[index] = {
                    ...state.gateways[index],
                    ...action.payload,
                    updated_at: action.payload.updated_at || Math.floor(Date.now() / 1000),
                };
            }
        },
        deleteGateway: (state, action: PayloadAction<string>) => {
            state.gateways = state.gateways.filter(
                (gateway) => gateway.gateway_id !== action.payload,
            );
            state.totalCount = Math.max(0, state.totalCount - 1);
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
        setFilters: (state, action: PayloadAction<GatewayFilterState>) => {
            state.filters = action.payload;
            state.searchTerm = action.payload.searchTerm;
            state.currentPage = 1;
        },
        clearFilters: (state) => {
            state.filters = defaultGatewayFilterState;
            state.searchTerm = '';
            state.currentPage = 1;
        },
    },
});

export const {
    setLoading,
    setError,
    setGateways,
    addGateway,
    updateGateway,
    deleteGateway,
    setPagination,
    setCurrentPage,
    setPageSize,
    setSearchTerm,
    setFilters,
    clearFilters,
} = gatewaySlice.actions;

export default gatewaySlice.reducer;
