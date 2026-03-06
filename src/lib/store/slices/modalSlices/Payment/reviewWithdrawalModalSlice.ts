import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface ReviewWithdrawalModalState {
    isOpen: boolean;
    isDirty: boolean;
    loading: boolean;
    error: string | null;
    withdrawalId: string | null;
    currentStatus: string;
    currentRemark: string;
}

const initialState: ReviewWithdrawalModalState = {
    isOpen: false,
    isDirty: false,
    loading: false,
    error: null,
    withdrawalId: null,
    currentStatus: '',
    currentRemark: '',
};

const reviewWithdrawalModalSlice = createSlice({
    name: 'reviewWithdrawalModal',
    initialState,
    reducers: {
        openModal: (
            state,
            action: PayloadAction<{
                withdrawalId: string;
                currentStatus: string;
                currentRemark?: string;
            }>,
        ) => {
            state.isOpen = true;
            state.withdrawalId = action.payload.withdrawalId;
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
            state.withdrawalId = null;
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
    reviewWithdrawalModalSlice.actions;

export default reviewWithdrawalModalSlice.reducer;
