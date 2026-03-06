import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface DepositModalState {
    isOpen: boolean;
    isDirty: boolean;
    tenantId: string;
    loading: boolean;
    error: string | null;
    mode?: string;
}

const initialState: DepositModalState = {
    isOpen: false,
    isDirty: false,
    tenantId: '',
    loading: false,
    error: null,
};

const depositModalSlice = createSlice({
    name: 'depositModal',
    initialState,
    reducers: {
        openModal: (state, action: PayloadAction<{ tenantId: string }>) => {
            state.isOpen = true;
            state.tenantId = action.payload.tenantId;
            state.isDirty = false;
            state.error = null;
        },
        closeModal: (state) => {
            state.isOpen = false;
            state.isDirty = false;
            state.error = null;
        },
        setMode: (state, action: PayloadAction<string>) => {
            state.mode = action.payload;
        },
        setIsDirty: (state, action: PayloadAction<boolean>) => {
            state.isDirty = action.payload;
        },
        setLoading: (state, action: PayloadAction<boolean>) => {
            state.loading = action.payload;
        },
        setError: (state, action: PayloadAction<string | null>) => {
            state.error = action.payload;
        },
    },
});

export const { openModal, closeModal, setIsDirty, setLoading, setError, setMode } =
    depositModalSlice.actions;

export default depositModalSlice.reducer;
