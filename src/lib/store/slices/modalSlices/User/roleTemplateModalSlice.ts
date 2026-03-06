import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { RoleAndPermissionTemplate } from '@/types/roleAndPermissionTypes';

interface RoleTemplateModalState {
    isOpen: boolean;
    loading: boolean;
    error: string | null;
    isDirty: boolean;
    mode: 'add' | 'edit';
    templateData: Partial<RoleAndPermissionTemplate>;
    tenant_id?: string;
}

const initialTemplateData: Partial<RoleAndPermissionTemplate> = {
    template_id: '',
    template_name: '',
    description: '',
    permissions: [],
    features: {},
};

const initialState: RoleTemplateModalState = {
    isOpen: false,
    loading: false,
    error: null,
    isDirty: false,
    mode: 'add',
    templateData: initialTemplateData,
    tenant_id: undefined,
};

const roleTemplateModalSlice = createSlice({
    name: 'roleTemplateModal',
    initialState,
    reducers: {
        openModal: (
            state,
            action: PayloadAction<{
                mode: 'add' | 'edit';
                templateData?: Partial<RoleAndPermissionTemplate>;
                tenant_id?: string;
            }>,
        ) => {
            state.isOpen = true;
            state.mode = action.payload.mode;
            state.templateData = action.payload.templateData || initialTemplateData;
            state.tenant_id = action.payload.tenant_id;
            state.isDirty = false;
            state.error = null;
        },
        closeModal: (state) => {
            state.isOpen = false;
            state.templateData = initialTemplateData;
            state.tenant_id = undefined;
            state.isDirty = false;
            state.error = null;
        },
        setMode: (state, action: PayloadAction<'add' | 'edit'>) => {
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
        setTemplateData: (state, action: PayloadAction<Partial<RoleAndPermissionTemplate>>) => {
            state.templateData = action.payload;
        },
    },
});

export const { openModal, closeModal, setMode, setIsDirty, setLoading, setError, setTemplateData } =
    roleTemplateModalSlice.actions;

export default roleTemplateModalSlice.reducer;
