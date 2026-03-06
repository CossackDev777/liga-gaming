import { createSlice } from '@reduxjs/toolkit';
import { PtTemplateEditConfigType, PtTemplateManagementModalState } from '@/types/ptTypes';

const initialPtTemplateEditConfigData: PtTemplateEditConfigType = {
    id: '',
    name: '',
    description: '',
    applicatioin_endpoint: '',
    created_at: 0,
    updated_at: 0,
    pt_percentage_by_category: {},
};

const initialState: PtTemplateManagementModalState = {
    isOpen: false,
    ptTemplateModal: '',
    isDirty: false,
    loading: false,
    isAddPtTemplate: false,
    ptTemplateEditConfigData: initialPtTemplateEditConfigData,
};

const ptTemplateManagementModalSlice = createSlice({
    name: 'ptTemplateManagementModal',
    initialState,
    reducers: {
        openModal: (state) => {
            state.isOpen = true;
        },
        closeModal: (state) => {
            state.isOpen = false;
        },
        setIsDirty: (state, action) => {
            state.isDirty = action.payload;
        },
        setLoading: (state, action) => {
            state.loading = action.payload;
        },
        setIsAdd: (state, action) => {
            state.isAddPtTemplate = action.payload;
        },
        setPtTemplateEditConfig: (state, action) => {
            state.ptTemplateEditConfigData = action.payload;
        },
    },
});

export const { openModal, closeModal, setPtTemplateEditConfig, setLoading, setIsDirty, setIsAdd } =
    ptTemplateManagementModalSlice.actions;
export default ptTemplateManagementModalSlice.reducer;
