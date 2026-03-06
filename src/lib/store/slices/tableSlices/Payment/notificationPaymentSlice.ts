import { NotificationTemplateResponse } from '@/types/paymentTypes';
import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { BaseFilterState } from '@/components/Sheet/FilterWrapper';

export interface NotificationPaymentFilterState extends BaseFilterState {
    searchTerm: string;
    channel?: string;
    event_type?: string;
    language: Record<string, boolean>;
    status: Record<string, boolean>;
}

export const defaultNotificationPaymentFilterState: NotificationPaymentFilterState = {
    searchTerm: '',
    channel: undefined,
    event_type: undefined,
    language: {},
    status: {},
};

interface NotificationPaymentState {
    templates: NotificationTemplateResponse[];
    loading: boolean;
    error: string | null;
    currentPage: number;
    totalPages: number;
    totalCount: number;
    pageSize: number;
    searchTerm: string;
    filters: NotificationPaymentFilterState;
}

const initialState: NotificationPaymentState = {
    templates: [],
    loading: false,
    error: null,
    currentPage: 1,
    totalPages: 1,
    totalCount: 0,
    pageSize: 10,
    searchTerm: '',
    filters: defaultNotificationPaymentFilterState,
};

const sortNotificationTemplates = (
    templates: NotificationTemplateResponse[],
): NotificationTemplateResponse[] => {
    return [...templates].sort((a, b) => {
        if (a.priority !== b.priority) {
            return a.priority - b.priority;
        }
        return a.template_name.localeCompare(b.template_name);
    });
};

const notificationPaymentSlice = createSlice({
    name: 'notificationPayment',
    initialState,
    reducers: {
        setLoading: (state, action: PayloadAction<boolean>) => {
            state.loading = action.payload;
        },
        setError: (state, action: PayloadAction<string | null>) => {
            state.error = action.payload;
        },
        setTemplates: (state, action: PayloadAction<NotificationTemplateResponse[]>) => {
            const activeTemplates = action.payload.filter(
                (template) => template.is_active !== false,
            );
            state.templates = sortNotificationTemplates(activeTemplates);
        },
        updateTemplate: (state, action: PayloadAction<NotificationTemplateResponse>) => {
            const index = state.templates.findIndex(
                (template) => template.template_id === action.payload.template_id,
            );
            if (index !== -1) {
                state.templates[index] = {
                    ...state.templates[index],
                    ...action.payload,
                };

                state.templates = sortNotificationTemplates(state.templates);
            }
        },
        addTemplate: (state, action: PayloadAction<NotificationTemplateResponse>) => {
            state.templates.push(action.payload);
            state.templates = sortNotificationTemplates(state.templates);
        },
        removeTemplate: (state, action: PayloadAction<string>) => {
            state.templates = state.templates.filter(
                (template) => template.template_id !== action.payload,
            );
        },
        setPagination: (
            state,
            action: PayloadAction<{
                currentPage: number;
                totalPages: number;
                totalCount: number;
                pageSize?: number;
            }>,
        ) => {
            state.currentPage = action.payload.currentPage;
            state.totalPages = action.payload.totalPages;
            state.totalCount = action.payload.totalCount;
            if (action.payload.pageSize) {
                state.pageSize = action.payload.pageSize;
            }
        },
        setCurrentPage: (state, action: PayloadAction<number>) => {
            state.currentPage = action.payload;
        },
        setPageSize: (state, action: PayloadAction<number>) => {
            state.pageSize = action.payload;
            state.currentPage = 1;
        },
        setSearchTerm: (state, action: PayloadAction<string>) => {
            state.searchTerm = action.payload;
            state.currentPage = 1;
        },
        setFilters: (state, action: PayloadAction<NotificationPaymentFilterState>) => {
            state.filters = action.payload;
            state.searchTerm = action.payload.searchTerm;
            state.currentPage = 1;
        },
        clearFilters: (state) => {
            state.filters = defaultNotificationPaymentFilterState;
            state.searchTerm = '';
            state.currentPage = 1;
        },
        resortTemplates: (state) => {
            state.templates = sortNotificationTemplates(state.templates);
        },
    },
});

export const {
    setLoading,
    setError,
    setTemplates,
    updateTemplate,
    addTemplate,
    removeTemplate,
    setPagination,
    setCurrentPage,
    setPageSize,
    setSearchTerm,
    setFilters,
    clearFilters,
    resortTemplates,
} = notificationPaymentSlice.actions;

export default notificationPaymentSlice.reducer;
