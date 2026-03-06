import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface KycModalState {
    isOpen: boolean;
    isDirty: boolean;
    showConfirmation: boolean;
    refreshTrigger: number;
}

const initialState: KycModalState = {
    isOpen: false,
    isDirty: false,
    showConfirmation: false,
    refreshTrigger: 0,
};

const kycModalSlice = createSlice({
    name: 'kycModal',
    initialState,
    reducers: {
        openModal: (state) => {
            state.isOpen = true;
            state.showConfirmation = false;
        },
        closeModal: (state) => {
            state.isOpen = false;
            state.isDirty = false;
            state.showConfirmation = false;
        },
        setIsDirty: (state, action: PayloadAction<boolean>) => {
            state.isDirty = action.payload;
        },
        setShowConfirmation: (state, action: PayloadAction<boolean>) => {
            state.showConfirmation = action.payload;
        },
        incrementRefreshTrigger: (state) => {
            state.refreshTrigger += 1;
        },
    },
});

export const { openModal, closeModal, setIsDirty, setShowConfirmation, incrementRefreshTrigger } =
    kycModalSlice.actions;

export default kycModalSlice.reducer;
