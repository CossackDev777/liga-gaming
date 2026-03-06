import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { NotificationTemplate } from "@/data/api/User/notificationTemplateApi";

interface NotificationTemplateFilterState {
  status: Record<string, boolean>;
  languages: Record<string, boolean>;
  channels: Record<string, boolean>;
  categories: Record<string, boolean>;
  formats: Record<string, boolean>;
  createdFrom?: Date;
  createdTo?: Date;
  statusSort: 'asc' | 'desc' | null;
  createdTimeSort: 'asc' | 'desc' | null;
  searchTerm: string;
}

interface NotificationTemplateState {
  templates: NotificationTemplate[];
  loading: boolean;
  error: string | null;
  currentPage: number;
  totalPages: number;
  totalCount: number;
  pageSize: number;
  searchTerm: string;
  filters: NotificationTemplateFilterState;
}

const defaultFilters: NotificationTemplateFilterState = {
  status: {},
  languages: {},
  channels: {},
  categories: {},
  formats: {},
  createdFrom: undefined,
  createdTo: undefined,
  statusSort: null,
  createdTimeSort: null,
  searchTerm: "",
};

const initialState: NotificationTemplateState = {
  templates: [],
  loading: false,
  error: null,
  currentPage: 1,
  totalPages: 1,
  totalCount: 0,
  pageSize: 10,
  searchTerm: "",
  filters: defaultFilters,
};

const notificationTemplateSlice = createSlice({
  name: "notificationTemplate",
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    setTemplates: (state, action: PayloadAction<NotificationTemplate[]>) => {
      state.templates = action.payload;
    },
    addTemplate: (state, action: PayloadAction<NotificationTemplate>) => {
      state.templates.unshift(action.payload);
      state.totalCount += 1;
    },
updateTemplate: (state, action: PayloadAction<NotificationTemplate>) => {
  const index = state.templates.findIndex(
    template => template.template_id === action.payload.template_id
  );
  if (index !== -1) {
    state.templates[index] = {
      ...state.templates[index], 
      ...action.payload,      
      updated_at: action.payload.updated_at || Math.floor(Date.now() / 1000)
    };
  }
},
    deleteTemplate: (state, action: PayloadAction<string>) => {
      state.templates = state.templates.filter(
        template => template.template_id !== action.payload
      );
      state.totalCount = Math.max(0, state.totalCount - 1);
    },
    setPagination: (state, action: PayloadAction<{
      currentPage: number;
      totalPages: number;
      totalCount: number;
      pageSize?: number;
    }>) => {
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
    setFilters: (state, action: PayloadAction<NotificationTemplateFilterState>) => {
      state.filters = action.payload;
      state.searchTerm = action.payload.searchTerm;
      state.currentPage = 1;
    },
    clearFilters: (state) => {
      state.filters = defaultFilters;
      state.searchTerm = "";
      state.currentPage = 1;
    },
  },
});

export const {
  setLoading,
  setError,
  setTemplates,
  addTemplate,
  updateTemplate,
  deleteTemplate,
  setPagination,
  setCurrentPage,
  setPageSize,
  setSearchTerm,
  setFilters,
  clearFilters,
} = notificationTemplateSlice.actions;

export default notificationTemplateSlice.reducer;