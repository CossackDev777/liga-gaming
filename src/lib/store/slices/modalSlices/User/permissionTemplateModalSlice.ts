import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { PermissionTemplate } from '@/data/api/User/permissionTemplateTable';
// interface PermissionTemplate {
//     tenant_id: string;
//     tenant_name: string;
//     description: string;
//     permissions: string[];
//     created_at: number;
//     created_by: string;
//     updated_at: number;
//     updated_by?: string;
//     remarks?: string;
//     admin_count?: number;
// }

interface PermissionTemplateModalState {
    isOpen: boolean;
    loading: boolean;
    error: string | null;
    isDirty: boolean;
    mode: 'add' | 'edit';
    templateData: Partial<PermissionTemplate>;
    tenant_id?: string;
}

const initialTemplateData: Partial<PermissionTemplate> = {
    template_id: '',
    template_name: '',
    description: '',
    permissions: [],
    features: {},
};

const initialState: PermissionTemplateModalState = {
    isOpen: false,
    loading: false,
    error: null,
    isDirty: false,
    mode: 'add',
    templateData: initialTemplateData,
    tenant_id: undefined,
};

const permissionTemplateModalSlice = createSlice({
    name: 'permissionTemplateModal',
    initialState,
    reducers: {
        openModal: (
            state,
            action: PayloadAction<{
                mode: 'add' | 'edit';
                templateData?: Partial<PermissionTemplate>;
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
        setTemplateData: (state, action: PayloadAction<Partial<PermissionTemplate>>) => {
            state.templateData = action.payload;
        },
    },
});

export const { openModal, closeModal, setMode, setIsDirty, setLoading, setError, setTemplateData } =
    permissionTemplateModalSlice.actions;

export default permissionTemplateModalSlice.reducer;
