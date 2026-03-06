import { createSlice } from '@reduxjs/toolkit';
import { TenantConfigurationState } from '@/types/tenantTypes';
import { AppDispatch } from '@/lib/store';

const initialState: TenantConfigurationState = {
    tenantId: 'f7e8d9c0-1a2b-4c4d-8e6f-7a8b9c0d1e2f',
    isDirty: false,
    isOnBack: false,
};
const tenantConfigurationSlice = createSlice({
    name: 'tenantConfiguration',
    initialState,
    reducers: {
        setTenantID: (state, action) => {
            state.tenantId = action.payload;
        },
        setIsDirty: (state, action) => {
            state.isDirty = action.payload;
        },
        setIsOnBack: (state, action) => {
            state.isOnBack = action.payload;
        },
    },
});
const tenantfilterAction = () => {
    return (dispatch: AppDispatch) => {
        dispatch(setTenantID('f7e8d9c0-1a2b-4c4d-8e6f-7a8b9c0d1e2f'));
    };
};

export const { setTenantID, setIsDirty, setIsOnBack } = tenantConfigurationSlice.actions;
export default tenantConfigurationSlice.reducer;
export { tenantfilterAction };
