import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface EditDepositModalState {
    isOpen: boolean;
    isDirty: boolean;
    loading: boolean;
    error: string | null;
    depositId: string | null;
    currentStatus: string;
    currentRemark: string;
}

const initialState: EditDepositModalState = {
    isOpen: false,
    isDirty: false,
    loading: false,
    error: null,
    depositId: null,
    currentStatus: '',
    currentRemark: '',
};

const editDepositModalSlice = createSlice({
    name: 'editDepositModal',
    initialState,
    reducers: {
        openModal: (
            state,
            action: PayloadAction<{
                depositId: string;
                currentStatus: string;
                currentRemark?: string;
            }>,
        ) => {
            state.isOpen = true;
            state.depositId = action.payload.depositId;
            state.currentStatus = action.payload.currentStatus;
            state.currentRemark = action.payload.currentRemark || '';
            state.isDirty = false;
            state.loading = false;
            state.error = null;
        },
        closeModal: (state) => {
            state.isOpen = false;
            state.isDirty = false;
            state.loading = false;
            state.error = null;
            state.depositId = null;
            state.currentStatus = '';
            state.currentRemark = '';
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

export const { openModal, closeModal, setIsDirty, setLoading, setError } =
    editDepositModalSlice.actions;

export default editDepositModalSlice.reducer;
