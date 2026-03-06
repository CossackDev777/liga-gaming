import { createSlice } from '@reduxjs/toolkit';
import { PtTemplateConfigType, PtTemplateModalState } from '@/types/ptTypes';

const initialPtTemplateConfigData: PtTemplateConfigType = {
    tenant_id: '',
    tenant_name: '',
    tenant_type: '',
    description: '',
    applied_template: {
        id: '',
        name: '',
    },
    pt_percentage_by_category: {},
};

const initialState: PtTemplateModalState = {
    isOpen: false,
    ptTemplateModal: '',
    loading: false,
    ptTemplateConfigData: initialPtTemplateConfigData,
};

const ptTemplateModalSlice = createSlice({
    name: 'addTenantPtTemplateModal',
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
        setPtTemplateConfig: (state, action) => {
            state.ptTemplateConfigData = action.payload;
        },
    },
});

export const { openModal, closeModal, setPtTemplateConfig, setLoading } =
    ptTemplateModalSlice.actions;
export default ptTemplateModalSlice.reducer;
