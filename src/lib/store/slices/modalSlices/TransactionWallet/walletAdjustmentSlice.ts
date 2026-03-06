import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface WalletAdjustmentModalState {
  isOpen: boolean;
  isDirty: boolean;
  error: string | null;
}

const initialState: WalletAdjustmentModalState = {
  isOpen: false,
  isDirty: false,
  error: null,
};

const walletAdjustmentSlice = createSlice({
  name: 'walletAdjustmentModal',
  initialState,
  reducers: {
    openModal: (state) => {
      state.isOpen = true;
    },
    closeModal: (state) => {
      state.isOpen = false;
    },
    setIsDirty: (state, action: PayloadAction<boolean>) => {
      state.isDirty = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
  },
});

export const { openModal, closeModal, setIsDirty, setError } = walletAdjustmentSlice.actions;

export default walletAdjustmentSlice.reducer;
