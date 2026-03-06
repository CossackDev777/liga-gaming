import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { GameProvider, GameProviderStatus } from '@/types/gameProviderTypes';

interface GameProvidersTableState {
    providers: GameProvider[];
    loading: boolean;
    currentPage: number;
    pageSize: number;
    totalCount: number;
    totalPages: number;
    searchTerm: string;
    statusFilter: 'ALL' | GameProviderStatus;
    selectedProviderId: string | null;
    error: string | null;
}

const initialState: GameProvidersTableState = {
    providers: [],
    loading: false,
    currentPage: 1,
    pageSize: 10,
    totalCount: 0,
    totalPages: 0,
    searchTerm: '',
    statusFilter: 'ALL',
    selectedProviderId: null,
    error: null,
};

const gameProvidersTableSlice = createSlice({
    name: 'gameProvidersTable',
    initialState,
    reducers: {
        setProviders: (state, action: PayloadAction<GameProvider[]>) => {
            state.providers = action.payload;
        },
        setLoading: (state, action: PayloadAction<boolean>) => {
            state.loading = action.payload;
        },
        setCurrentPage: (state, action: PayloadAction<number>) => {
            state.currentPage = action.payload;
        },
        setPageSize: (state, action: PayloadAction<number>) => {
            state.pageSize = action.payload;
            state.currentPage = 1; // Reset to first page when page size changes
        },
        setTotalCount: (state, action: PayloadAction<number>) => {
            state.totalCount = action.payload;
        },
        setTotalPages: (state, action: PayloadAction<number>) => {
            state.totalPages = action.payload;
        },
        setPaginationData: (
            state,
            action: PayloadAction<{ total: number; totalPages: number; page: number }>,
        ) => {
            state.totalCount = action.payload.total;
            state.totalPages = action.payload.totalPages;
            state.currentPage = action.payload.page;
        },
        setSearchTerm: (state, action: PayloadAction<string>) => {
            state.searchTerm = action.payload;
            state.currentPage = 1; // Reset to first page when search changes
        },
        setStatusFilter: (state, action: PayloadAction<'ALL' | GameProviderStatus>) => {
            state.statusFilter = action.payload;
            state.currentPage = 1; // Reset to first page when filter changes
        },
        setSelectedProviderId: (state, action: PayloadAction<string | null>) => {
            state.selectedProviderId = action.payload;
        },
        setError: (state, action: PayloadAction<string | null>) => {
            state.error = action.payload;
        },
        resetFilters: (state) => {
            state.searchTerm = '';
            state.statusFilter = 'ALL';
            state.currentPage = 1;
            state.error = null;
        },
    },
});

export const {
    setProviders,
    setLoading,
    setCurrentPage,
    setPageSize,
    setTotalCount,
    setTotalPages,
    setPaginationData,
    setSearchTerm,
    setStatusFilter,
    setSelectedProviderId,
    setError,
    resetFilters,
} = gameProvidersTableSlice.actions;

export default gameProvidersTableSlice.reducer;
