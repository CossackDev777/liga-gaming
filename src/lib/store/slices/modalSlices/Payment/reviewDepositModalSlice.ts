import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface ReviewDepositModalState {
    isOpen: boolean;
    isDirty: boolean;
    tenantId: string;
    loading: boolean;
    error: string | null;
    depositId: string | null;
    currentStatus: string;
    currentRemark: string;
}

const initialState: ReviewDepositModalState = {
    isOpen: false,
    isDirty: false,
    tenantId: '',
    loading: false,
    error: null,
    depositId: null,
    currentStatus: '',
    currentRemark: '',
};

const reviewDepositModalSlice = createSlice({
    name: 'reviewDepositModal',
    initialState,
    reducers: {
        openModal: (
            state,
            action: PayloadAction<{
                tenantId: string;
                depositId: string;
                currentStatus: string;
                currentRemark?: string;
            }>,
        ) => {
            state.isOpen = true;
            state.tenantId = action.payload.tenantId;
            state.depositId = action.payload.depositId;
            state.currentStatus = action.payload.currentStatus;
            state.currentRemark = action.payload.currentRemark || '';
            state.isDirty = false;
            state.error = null;
        },
        closeModal: (state) => {
            state.isOpen = false;
            state.isDirty = false;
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
    reviewDepositModalSlice.actions;

export default reviewDepositModalSlice.reducer;
