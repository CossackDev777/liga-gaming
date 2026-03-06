import { GatewayWithConfig } from '@/types/paymentTypes';
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface GatewayConfigFilterState {
    searchTerm: string;
    status: 'all' | 'configured' | 'not_configured';
    currencies: string[];
}

const defaultGatewayConfigFilterState: GatewayConfigFilterState = {
    searchTerm: '',
    status: 'all',
    currencies: [],
};

interface GatewayConfigState {
    gatewayConfigs: GatewayWithConfig[];
    loading: boolean;
    error: string | null;
    currentPage: number;
    totalPages: number;
    totalCount: number;
    pageSize: number;
    searchTerm: string;
    filters: GatewayConfigFilterState;
}

const initialState: GatewayConfigState = {
    gatewayConfigs: [],
    loading: false,
    error: null,
    currentPage: 1,
    totalPages: 1,
    totalCount: 0,
    pageSize: 10,
    searchTerm: '',
    filters: defaultGatewayConfigFilterState,
};

const sortGatewayConfigs = (configs: GatewayWithConfig[]): GatewayWithConfig[] => {
    return [...configs].sort((a, b) => {
        if (a.tenant_config && !b.tenant_config) return -1;
        if (!a.tenant_config && b.tenant_config) return 1;

        if (a.tenant_config && b.tenant_config) {
            return a.tenant_config.display_order - b.tenant_config.display_order;
        }

        return a.gateway_name.localeCompare(b.gateway_name);
    });
};

const gatewayConfigSlice = createSlice({
    name: 'gatewayConfig',
    initialState,
    reducers: {
        setLoading: (state, action: PayloadAction<boolean>) => {
            state.loading = action.payload;
        },
        setError: (state, action: PayloadAction<string | null>) => {
            state.error = action.payload;
        },
        setGatewayConfigs: (state, action: PayloadAction<GatewayWithConfig[]>) => {
            state.gatewayConfigs = action.payload;
        },
        updateGatewayConfig: (state, action: PayloadAction<GatewayWithConfig>) => {
            const index = state.gatewayConfigs.findIndex(
                (config) => config.gateway_id === action.payload.gateway_id,
            );
            if (index !== -1) {
                state.gatewayConfigs[index] = {
                    ...state.gatewayConfigs[index],
                    ...action.payload,
                };

                state.gatewayConfigs = sortGatewayConfigs(state.gatewayConfigs);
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
        setFilters: (state, action: PayloadAction<GatewayConfigFilterState>) => {
            state.filters = action.payload;
            state.searchTerm = action.payload.searchTerm;
            state.currentPage = 1;
        },
        clearFilters: (state) => {
            state.filters = defaultGatewayConfigFilterState;
            state.searchTerm = '';
            state.currentPage = 1;
        },
        resortGatewayConfigs: (state) => {
            state.gatewayConfigs = sortGatewayConfigs(state.gatewayConfigs);
        },
    },
});

export const {
    setLoading,
    setError,
    setGatewayConfigs,
    updateGatewayConfig,
    setPagination,
    setCurrentPage,
    setPageSize,
    setSearchTerm,
    setFilters,
    clearFilters,
    resortGatewayConfigs,
} = gatewayConfigSlice.actions;

export default gatewayConfigSlice.reducer;
export { defaultGatewayConfigFilterState };
export type { GatewayConfigFilterState };
