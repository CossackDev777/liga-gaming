import { createSlice } from "@reduxjs/toolkit";
import { TenantDataType, TenantModalState } from "@/types/tenantTypes";

const initialTenantData: TenantDataType = {
  id: "",
  root_admin_username: "",
  root_admin_password: "",
  timezone: "",
  nickname: "",
  accepted_currencies: [],
  tenantCode: "",
  ptTemplate: "",
  whitelistIp: [""]
};

const initialState: TenantModalState = {
  isOpen: false,
  loading: false,
  isDirty: false,
  error: null,
  mode: "add",
  tenantData: initialTenantData,
};

const tenantModalSlice = createSlice({
  name: "tenantModal",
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
    setTenantData: (state, action) => {
      state.tenantData = action.payload;
    },
    setMode: (state, action) => {
      state.mode = action.payload;
    },
  },
});

export const { openModal, closeModal, setLoading, setIsDirty, setTenantData, setMode } = tenantModalSlice.actions;
export default tenantModalSlice.reducer;
