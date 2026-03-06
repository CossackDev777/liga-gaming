import { createSlice } from "@reduxjs/toolkit";
import { ThemeConfigurationState } from "@/types/themeTypes";
import { AppDispatch } from "@/lib/store";


const initialState: ThemeConfigurationState = {
  themeId: 'admin',
  isDirty: false,
  isOnBack: false,
};
const themeConfigurationSlice = createSlice({
  name: "themeConfiguration",
  initialState,
  reducers: {
    setThemeID: (state, action) => {
      state.themeId = action.payload;
    },
    setIsDirty: (state, action) => {
      state.isDirty = action.payload;
    }, 
    setIsOnBack: (state, action) => {
      state.isOnBack = action.payload;
    }
  },
});
const themefilterAction = () => {
  return (dispatch: AppDispatch) => { 
    dispatch(setThemeID('admin'));
  }
}

export const { setThemeID, setIsDirty, setIsOnBack } = themeConfigurationSlice.actions;
export default themeConfigurationSlice.reducer;
export { themefilterAction };
