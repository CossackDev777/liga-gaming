import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { TenantManagementTableDataType, TenantManagementTableDataInterface } from '@/types/tenantTypes';

const initialValue: TenantManagementTableDataType = {
    id: "",
    code: "",
    name: "",
    type: "",
    status: "",
    parent_name: "",
    pt_template_id: "",
    pt_template_name: "",
    balance_usd: 0,
    created_at: 0,
    updated_at: 0
};

const initialState: TenantManagementTableDataInterface = {
    tenants: [initialValue],
};

const tenantManagementTableSlice = createSlice({
    name: 'tenantManagementTable',
    initialState,
    reducers: {
        setTenantManagementTable(
            state,
            action: PayloadAction<TenantManagementTableDataType[]>
        ) {
            state.tenants = action.payload;
        },
        addTenant(
            state,
            action: PayloadAction<TenantManagementTableDataType>
        ) {
            state.tenants.push(action.payload);
        },
        deleteTenant(
            state,
            action: PayloadAction<string> // Pass the tenant id
        ) {
            state.tenants = state.tenants.filter(
                (tenant) => tenant.id !== action.payload
            );
        },
        editTenant(state, action) {
            const index = state.tenants.findIndex(
                (tenant) => tenant.id === action.payload.id
            );
            if (index !== -1) {
                state.tenants[index].status = action.payload.status;
            }
        },
    },
});

export const {
    setTenantManagementTable,
    addTenant,
    deleteTenant,
    editTenant,
} = tenantManagementTableSlice.actions;

export default tenantManagementTableSlice.reducer;
