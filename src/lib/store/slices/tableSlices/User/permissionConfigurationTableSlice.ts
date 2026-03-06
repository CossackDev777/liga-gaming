import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { PermissionTemplate } from '@/data/api/User/permissionManagementTable';
import { PermissionTemplateFilterState } from '@/components/Sheet/permissionManagement/permissionFilterPanel';
// interface PermissionTemplateFilterState {
//   status: Record<string, boolean>;
//   categories: Record<string, boolean>;
//   riskLevels: Record<string, boolean>;
//   createdFrom?: Date;
//   createdTo?: Date;
//   templateNameSort: 'asc' | 'desc' | null;
//   createdTimeSort: 'asc' | 'desc' | null;
//   searchTerm: string;
// }

interface PermissionTemplateState {
    templates: PermissionTemplate[];
    loading: boolean;
    error: string | null;
    currentPage: number;
    totalPages: number;
    totalCount: number;
    pageSize: number;
    searchTerm: string;
    filters: PermissionTemplateFilterState;
    tenantId: string;
}

const defaultFilters: PermissionTemplateFilterState = {
    status: {},
    categories: {},
    riskLevels: {},
    createdFrom: undefined,
    createdTo: undefined,
    templateNameSort: null,
    createdTimeSort: null,
    searchTerm: '',
};

const initialState: PermissionTemplateState = {
    templates: [],
    loading: false,
    error: null,
    currentPage: 1,
    totalPages: 1,
    totalCount: 0,
    pageSize: 10,
    searchTerm: '',
    filters: defaultFilters,
    tenantId: '',
};

const permissionTemplateSlice = createSlice({
    name: 'permissionTemplate',
    initialState,
    reducers: {
        setLoading: (state, action: PayloadAction<boolean>) => {
            state.loading = action.payload;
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
        setFilters: (state, action: PayloadAction<Partial<PermissionTemplateState['filters']>>) => {
            state.filters = { ...state.filters, ...action.payload };
            state.currentPage = 1;
        },
        clearFilters: (state) => {
            state.filters = defaultFilters;
            state.searchTerm = '';
            state.currentPage = 1;
        },
        setTenantId: (state, action: PayloadAction<string>) => {
            state.tenantId = action.payload;
        },
        setError: (state, action: PayloadAction<string | null>) => {
            state.error = action.payload;
        },
        setTemplates: (
            state,
            action: PayloadAction<{
                items: PermissionTemplate[];
                total_count: number;
                page: number;
                page_size: number;
                total_pages: number;
            }>,
        ) => {
            state.templates = action.payload.items;
            state.totalCount = action.payload.total_count;
            state.totalPages = action.payload.total_pages;
            state.currentPage = action.payload.page;
            state.error = null;
        },
        addTemplate: (state, action: PayloadAction<PermissionTemplate>) => {
            state.templates.unshift(action.payload);
            state.totalCount += 1;
        },
        updateTemplate: (state, action: PayloadAction<PermissionTemplate>) => {
            const index = state.templates.findIndex(
                (template) => template.template_id === action.payload.template_id,
            );
            if (index !== -1) {
                state.templates[index] = action.payload;
            }
        },
        removeTemplate: (state, action: PayloadAction<string>) => {
            state.templates = state.templates.filter(
                (template) => template.template_id !== action.payload,
            );
            state.totalCount -= 1;
        },
        addTemplateOptimistic: (state, action: PayloadAction<PermissionTemplate>) => {
            state.templates.unshift(action.payload);
            state.totalCount += 1;
        },
        updateTemplateOptimistic: (state, action: PayloadAction<PermissionTemplate>) => {
            const index = state.templates.findIndex(
                (template) => template.template_id === action.payload.template_id,
            );
            if (index !== -1) {
                state.templates[index] = action.payload;
            }
        },
        removeTemplateOptimistic: (state, action: PayloadAction<string>) => {
            state.templates = state.templates.filter(
                (template) => template.template_id !== action.payload,
            );
            state.totalCount -= 1;
        },
    },
});

export const {
    setLoading,
    setCurrentPage,
    setPageSize,
    setSearchTerm,
    setFilters,
    clearFilters,
    setTenantId,
    setError,
    setTemplates,
    addTemplate,
    updateTemplate,
    removeTemplate,
    addTemplateOptimistic,
    updateTemplateOptimistic,
    removeTemplateOptimistic,
} = permissionTemplateSlice.actions;

export default permissionTemplateSlice.reducer;
