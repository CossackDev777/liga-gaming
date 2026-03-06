import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface PermissionTemplate {
    template_id: string;
    template_name: string;
    description: string;
    permissions: string[];
    created_at: number;
    created_by: string;
    updated_at: number;
    updated_by?: string;
    remarks?: string;
    admin_count?: number;
}

interface PermissionTemplateModalState {
    isOpen: boolean;
    loading: boolean;
    error: string | null;
    isDirty: boolean;
    mode: 'add' | 'edit';
    templateData: Partial<PermissionTemplate>;
    templateId?: string;
}

const initialTemplateData: Partial<PermissionTemplate> = {
    template_name: '',
    description: '',
    permissions: [],
    remarks: '',
};

const initialState: PermissionTemplateModalState = {
    isOpen: false,
    loading: false,
    error: null,
    isDirty: false,
    mode: 'add',
    templateData: initialTemplateData,
    templateId: undefined,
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
                templateId?: string;
            }>,
        ) => {
            state.isOpen = true;
            state.mode = action.payload.mode;
            state.templateData = action.payload.templateData || initialTemplateData;
            state.templateId = action.payload.templateId;
            state.isDirty = false;
            state.error = null;
        },
        closeModal: (state) => {
            state.isOpen = false;
            state.templateData = initialTemplateData;
            state.templateId = undefined;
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
