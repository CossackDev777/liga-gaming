import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface RemarkModalState {
  isOpen: boolean;
  loading: boolean;
  error: string | null;
  isDirty: boolean;
  mode: "add" | "edit";
  logId: string;
  currentRemark: string;
  tenantId: string;
}

const initialState: RemarkModalState = {
  isOpen: false,
  loading: false,
  error: null,
  isDirty: false,
  mode: "add",
  logId: "",
  currentRemark: "",
  tenantId: "",
};

const paymentLogsModalSlice = createSlice({
  name: "paymentLogsModal",
  initialState,
  reducers: {
    openModal: (state, action: PayloadAction<{ 
      mode: "add" | "edit"; 
      logId: string;
      currentRemark?: string;
      tenantId: string 
    }>) => {
      state.isOpen = true;
      state.mode = action.payload.mode;
      state.logId = action.payload.logId;
      state.currentRemark = action.payload.currentRemark || "";
      state.tenantId = action.payload.tenantId;
      state.isDirty = false;
      state.error = null;
    },
    closeModal: (state) => {
      state.isOpen = false;
      state.logId = "";
      state.currentRemark = "";
      state.isDirty = false;
      state.error = null;
    },
    setMode: (state, action: PayloadAction<"add" | "edit">) => {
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
    setCurrentRemark: (state, action: PayloadAction<string>) => {
      state.currentRemark = action.payload;
    },
  },
});

export const {
  openModal,
  closeModal,
  setMode,
  setIsDirty,
  setLoading,
  setError,
  setCurrentRemark,
} = paymentLogsModalSlice.actions;

export default paymentLogsModalSlice.reducer;