import { createSlice } from "@reduxjs/toolkit";
import { SettingsState } from "@/types/settingsTypes";


const initialState: SettingsState = {
    tenantId: 'admin',
    isDirty: false,
};
const SettingsSlice = createSlice({
    name: "settings",
    initialState,
    reducers: {
        setTenantID: (state, action) => {
            state.tenantId = action.payload;
        },
        setIsDirty: (state, action) => {
            state.isDirty = action.payload;
        },
    },
});

export const { setTenantID, setIsDirty } = SettingsSlice.actions;
export default SettingsSlice.reducer;
