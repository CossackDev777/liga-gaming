import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Game } from '@/types/aggregatorTypes';

interface IndividualGamesFilterState {
    searchTerm: string;
    status: 'all' | 'active' | 'inactive';
}

const defaultIndividualGamesFilterState: IndividualGamesFilterState = {
    searchTerm: '',
    status: 'all',
};

interface IndividualGamesTableState {
    games: Game[];
    loading: boolean;
    error: string | null;
    currentPage: number;
    totalPages: number;
    totalCount: number;
    pageSize: number;
    searchTerm: string;
    filters: IndividualGamesFilterState;
    selectedCategoryId: string;
}

const initialState: IndividualGamesTableState = {
    games: [],
    loading: false,
    error: null,
    currentPage: 1,
    totalPages: 1,
    totalCount: 0,
    pageSize: 10,
    searchTerm: '',
    filters: defaultIndividualGamesFilterState,
    selectedCategoryId: '',
};

const individualGamesTableSlice = createSlice({
    name: 'individualGamesTable',
    initialState,
    reducers: {
        setLoading: (state, action: PayloadAction<boolean>) => {
            state.loading = action.payload;
        },
        setError: (state, action: PayloadAction<string | null>) => {
            state.error = action.payload;
        },
        setGames: (state, action: PayloadAction<Game[]>) => {
            state.games = action.payload;
        },
        setTotalCount: (state, action: PayloadAction<number>) => {
            state.totalCount = action.payload;
            state.totalPages = Math.ceil(action.payload / state.pageSize);
        },
        updateGame: (state, action: PayloadAction<Game>) => {
            const index = state.games.findIndex(
                (game) =>
                    game.game_name === action.payload.game_name &&
                    game.provider_name === action.payload.provider_name,
            );
            if (index !== -1) {
                state.games[index] = {
                    ...state.games[index],
                    ...action.payload,
                };
            }
        },
        setSelectedCategoryId: (state, action: PayloadAction<string>) => {
            state.selectedCategoryId = action.payload;
            state.currentPage = 1;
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
            state.totalPages = Math.ceil(state.totalCount / action.payload);
        },
        setSearchTerm: (state, action: PayloadAction<string>) => {
            state.searchTerm = action.payload;
            state.currentPage = 1;
        },
        setFilters: (state, action: PayloadAction<IndividualGamesFilterState>) => {
            state.filters = action.payload;
            state.searchTerm = action.payload.searchTerm;
            state.currentPage = 1;
        },
        clearFilters: (state) => {
            state.filters = defaultIndividualGamesFilterState;
            state.searchTerm = '';
            state.currentPage = 1;
        },
    },
});

export const {
    setLoading,
    setError,
    setGames,
    setTotalCount,
    updateGame,
    setSelectedCategoryId,
    setPagination,
    setCurrentPage,
    setPageSize,
    setSearchTerm,
    setFilters,
    clearFilters,
} = individualGamesTableSlice.actions;

export default individualGamesTableSlice.reducer;
export { defaultIndividualGamesFilterState };
export type { IndividualGamesFilterState };
