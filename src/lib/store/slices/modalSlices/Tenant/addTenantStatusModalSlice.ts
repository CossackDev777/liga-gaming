import { createSlice } from "@reduxjs/toolkit";
import { StatusModalState } from "@/types/tenantTypes";

const initialState: StatusModalState = {
  isOpen: false,
  mode: 'success',
  username: '',
  password: '',
  statusModal: "",
};

const statusModalSlice = createSlice({
  name: "addTenantStatusModal",
  initialState,
  reducers: {
    openModal: (state) => {
      state.isOpen = true;
    },
    closeModal: (state) => {
      state.isOpen = false;
    },
    setMode: (state, action) => {
      state.mode = action.payload;
    },
    setUsername: (state, action) => {
      state.username = action.payload;
    },
    setPassword: (state, action) => {
      state.password = action.payload;
    },
  },
});

export const { openModal, closeModal, setMode, setUsername, setPassword } = statusModalSlice.actions;
export default statusModalSlice.reducer;
