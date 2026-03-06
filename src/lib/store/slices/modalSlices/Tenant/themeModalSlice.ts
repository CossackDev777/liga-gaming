import { createSlice } from "@reduxjs/toolkit";
import { ThemeDataType, ThemeModalState } from "@/types/themeTypes";

const initialThemeData: ThemeDataType = {
  id: '',
  name: '',
  description: '',
  cloudfront_distribution_id: '',
  cloudfront_origin_domain: '',
};

const initialState: ThemeModalState = {
  isOpen: false,
  loading: false,
  isDirty: false,
  error: null,
  mode: "add",
  themeData: initialThemeData,
};

const themeModalSlice = createSlice({
  name: "themeModal",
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
    setThemeData: (state, action) => {
      state.themeData = action.payload;
    },
    setMode: (state, action) => {
      state.mode = action.payload;
    },
  },
});

export const { openModal, closeModal, setLoading, setIsDirty, setThemeData, setMode } = themeModalSlice.actions;
export default themeModalSlice.reducer;
