// src/store/slices/filterSlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface FilterState {
    searchTerm: string;
    usernameSort: "asc" | "desc" | null;
    status: string | undefined;
    type: string | undefined;
    parentId: string | undefined;
    createdFrom: number | undefined;
    createdTo: number | undefined;
    currencies: string[];
    accountStatus: string[];
}

const initialState: FilterState = {
    searchTerm: '',
    usernameSort: null,
    status: undefined,
    type: undefined,
    parentId: undefined,
    createdFrom: undefined,
    createdTo: undefined,
    currencies: [],
    accountStatus: [],
};

const filterSlice = createSlice({
    name: 'filters',
    initialState,
    reducers: {
        setFilters: (state, action: PayloadAction<FilterState>) => {
            return { ...state, ...action.payload };
        },
        setSearchTerm: (state, action: PayloadAction<string>) => {
            state.searchTerm = action.payload;
        },
        setStatus: (state, action: PayloadAction<string | undefined>) => {
            state.status = action.payload;
        },
        setType: (state, action: PayloadAction<string | undefined>) => {
            state.type = action.payload;
        },
        setParentId: (state, action: PayloadAction<string | undefined>) => {
            state.parentId = action.payload;
        },
        setCreatedFrom: (state, action: PayloadAction<number | undefined>) => {
            state.createdFrom = action.payload;
        },
        setCreatedTo: (state, action: PayloadAction<number | undefined>) => {
            state.createdTo = action.payload;
        },
        setCurrencies: (state, action: PayloadAction<string[]>) => {
            state.currencies = action.payload;
        },
        setAccountStatus: (state, action: PayloadAction<string[]>) => {
            state.accountStatus = action.payload;
        },
    },
});

export const { setFilters, setSearchTerm, setStatus, setType, setParentId, setCreatedFrom, setCreatedTo, setCurrencies, setAccountStatus } = filterSlice.actions;

export default filterSlice.reducer;
