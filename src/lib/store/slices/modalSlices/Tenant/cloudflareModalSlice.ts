import { createSlice } from "@reduxjs/toolkit";

interface CloudflareModalState {
  isOpen: boolean;
  loading?: boolean;
  isDirty?: boolean;
  error?: string | null;
}

const initialState: CloudflareModalState = {
  isOpen: false,
  loading: false,
  isDirty: false,
  error: null,
};

const cloudflareModalSlice = createSlice({
  name: "cloudflareModal",
  initialState,
  reducers: {
    openModal: (state) => {
      state.isOpen = true;
    },
    closeModal: (state) => {
      state.isOpen = false;
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setIsDirty: (state, action) => {
      state.isDirty = action.payload;
    },
  },
});

export const { openModal, closeModal, setLoading, setIsDirty } = cloudflareModalSlice.actions;
export default cloudflareModalSlice.reducer;
