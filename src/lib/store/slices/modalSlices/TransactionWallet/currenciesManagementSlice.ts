import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Currency } from '@/types/currenciesTypes';

export type ModalMode = 'add' | 'edit';

interface CurrenciesManagementModalState {
    isOpen: boolean;
    isDirty: boolean;
    error: string | null;
    mode: ModalMode;
    selectedCurrency: Currency | null;
    // TODO: Temporary solution for syncing currency data and status locally
    lastStatusUpdate: {
        currency_code: string;
        status: 'ACTIVE' | 'INACTIVE';
    } | null;
    lastCurrencyDataUpdate: {
        currency_code: string;
        currency_name: string;
        symbol: string;
        decimal_places?: number;
        auto_update_rate?: boolean;
    } | null;
}

const initialState: CurrenciesManagementModalState = {
    isOpen: false,
    isDirty: false,
    error: null,
    mode: 'add',
    selectedCurrency: null,
    lastStatusUpdate: null,
    lastCurrencyDataUpdate: null,
};

const currenciesManagementSlice = createSlice({
    name: 'currenciesManagementModal',
    initialState,
    reducers: {
        openModal: (state, action: PayloadAction<{ mode: ModalMode; currency?: Currency }>) => {
            state.isOpen = true;
            state.mode = action.payload.mode;
            state.selectedCurrency = action.payload?.currency || null;
            state.error = null;
            state.isDirty = false;
        },
        closeModal: (state) => {
            state.isOpen = false;
            state.mode = 'add';
            state.selectedCurrency = null;
            state.error = null;
            state.isDirty = false;
        },
        setIsDirty: (state, action: PayloadAction<boolean>) => {
            state.isDirty = action.payload;
        },
        // TODO: Temporary solution for syncing status locally until refetch real API
        setCurrencyStatusLocal: (
            state,
            action: PayloadAction<{
                currency_code: string;
                status: 'ACTIVE' | 'INACTIVE';
            }>,
        ) => {
            state.lastStatusUpdate = action.payload;
            if (
                state.selectedCurrency &&
                state.selectedCurrency.currency_code === action.payload.currency_code
            ) {
                state.selectedCurrency.status = action.payload.status;
            }
        },
        // TODO: Temporary solution for syncing currency data locally until refetch real API
        setCurrencyDataLocal: (
            state,
            action: PayloadAction<{
                currency_code: string;
                currency_name: string;
                symbol: string;
                decimal_places?: number;
                auto_update_rate?: boolean;
            }>,
        ) => {
            state.lastCurrencyDataUpdate = action.payload;
            if (
                state.selectedCurrency &&
                state.selectedCurrency.currency_code === action.payload.currency_code
            ) {
                state.selectedCurrency.currency_name = action.payload.currency_name;
                state.selectedCurrency.symbol = action.payload.symbol;
                if (action.payload.decimal_places !== undefined) {
                    state.selectedCurrency.decimal_places = action.payload.decimal_places;
                }
                if (action.payload.auto_update_rate !== undefined) {
                    state.selectedCurrency.auto_update_rate = action.payload.auto_update_rate;
                }
            }
        },
    },
});

export const { openModal, closeModal, setIsDirty, setCurrencyStatusLocal, setCurrencyDataLocal } =
    currenciesManagementSlice.actions;

export default currenciesManagementSlice.reducer;
