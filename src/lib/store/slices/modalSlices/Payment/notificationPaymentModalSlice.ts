import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { NotificationTemplateResponse } from '@/types/paymentTypes';

interface NotificationTemplateModalState {
    isOpen: boolean;
    loading: boolean;
    error: string | null;
    isDirty: boolean;
    mode: 'add' | 'edit' | 'view';
    templateData: Partial<NotificationTemplateResponse>;
    templateId?: string;
    tenantId: string;
}

const initialTemplateData: Partial<NotificationTemplateResponse> = {
    template_name: '',
    template_code: '',
    event_type: '',
    channel: '',
    language: '',
    subject: '',
    content: '',
    variables: [],
    is_active: true,
    priority: 10,
};

const initialState: NotificationTemplateModalState = {
    isOpen: false,
    loading: false,
    error: null,
    isDirty: false,
    mode: 'add',
    templateData: initialTemplateData,
    templateId: undefined,
    tenantId: '',
};

const notificationTemplateModalSlice = createSlice({
    name: 'notificationPaymentModal',
    initialState,
    reducers: {
        openModal: (
            state,
            action: PayloadAction<{
                mode: 'add' | 'edit' | 'view';
                templateData?: Partial<NotificationTemplateResponse>;
                templateId?: string;
                tenantId: string;
            }>,
        ) => {
            state.isOpen = true;
            state.mode = action.payload.mode;
            state.templateData = action.payload.templateData || initialTemplateData;
            state.templateId = action.payload.templateId;
            state.tenantId = action.payload.tenantId;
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
        setMode: (state, action: PayloadAction<'add' | 'edit' | 'view'>) => {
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
        setTemplateData: (state, action: PayloadAction<Partial<NotificationTemplateResponse>>) => {
            state.templateData = action.payload;
        },
    },
});

export const { openModal, closeModal, setMode, setIsDirty, setLoading, setError, setTemplateData } =
    notificationTemplateModalSlice.actions;

export default notificationTemplateModalSlice.reducer;
