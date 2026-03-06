import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { VipSystem } from '@/types/vipSystemTypes';

const initialValue: VipSystem = {
    vip_config_id: '',
    tenant_id: true,
    page_name: 'FAQ',
    vip_tier: 'BRONZE',
    page_id: '',
    meta_title: '',
    meta_description: '',
    status: 'INACTIVE',
    created_by: '',
    updated_by: '',
    created_at: 0,
    updated_at: 0,
};

const initialState: Record<string, VipSystem[]> = {
    vipsystems: [initialValue],
};

const vipSystemConfigurationTableSlice = createSlice({
    name: 'vipSystemConfigurationTable',
    initialState,
    reducers: {
        setVipSystemConfigurationTable(state, action: PayloadAction<VipSystem[]>) {
            state.vipsystems = action.payload;
        },
        addVipSystem(state, action: PayloadAction<VipSystem>) {
            state.vipsystems.push(action.payload);
        },
        deleteVipSystem(state, action: PayloadAction<string>) {
            state.vipsystems = state.vipsystems.filter(
                (vipsystem) => vipsystem.vip_config_id !== action.payload,
            );
        },
        editVipSystem(state, action: PayloadAction<VipSystem>) {
            const index = state.vipsystems.findIndex(
                (vipsystem) => vipsystem.vip_config_id === action.payload.vip_config_id,
            );
            if (index !== -1) {
                state.vipsystems[index] = action.payload;
            }
        },
        editVipSystemStatus(
            state,
            action: PayloadAction<{ vip_config_id: string; status: string }>,
        ) {
            const index = state.vipsystems.findIndex(
                (vipsystem) => vipsystem.vip_config_id === action.payload.vip_config_id,
            );
            if (index !== -1) {
                state.vipsystems[index].status =
                    action.payload.status == 'ACTIVE' ? 'ACTIVE' : 'INACTIVE';
            }
        },
    },
});

export const {
    setVipSystemConfigurationTable,
    deleteVipSystem,
    addVipSystem,
    editVipSystem,
    editVipSystemStatus,
} = vipSystemConfigurationTableSlice.actions;

export default vipSystemConfigurationTableSlice.reducer;
