import { createSlice } from "@reduxjs/toolkit";

interface ConfirmCloseModalState {
  isOpen: boolean;
  closeConfirmedModal: string
}

const initialState: ConfirmCloseModalState = {
  isOpen: false,
  closeConfirmedModal: "",
};

const confirmCloseModalSlice = createSlice({
  name: "confirmCloseModal",
  initialState,
  reducers: {
    openModal: (state) => {
      state.isOpen = true;
    },
    closeModal: (state) => {
      state.isOpen = false;
    },
    setCloseConfirmedModal: (state, action) => {
      state.closeConfirmedModal = action.payload;
    },
  },
});

export const { openModal, closeModal, setCloseConfirmedModal } = confirmCloseModalSlice.actions;
export default confirmCloseModalSlice.reducer;
