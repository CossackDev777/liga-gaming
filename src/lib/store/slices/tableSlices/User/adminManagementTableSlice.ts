import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Admin } from "@/data/mock/User/adminTableData";

interface AdminTableState {
  admins: Admin[];
  loading: boolean;
  error: string | null;
  currentPage: number;
  totalCount: number;
  rowsPerPage: number;
  filters: {
    search?: string;
    status?: string;
    permissionTemplate?: string;
    createdFrom?: string;
    createdTo?: string;
    lastActiveFrom?: string;
    sortBy?: string;
    sortOrder?: string;
  };
  tenantId: string;
}

const initialState: AdminTableState = {
  admins: [],
  loading: false,
  error: null,
  currentPage: 1,
  totalCount: 0,
  rowsPerPage: 10,
  filters: {},
  tenantId: "",
};

interface AdminsResponse {
  items: Admin[];
  total_count: number;
  page: number;
  page_size: number;
  total_pages: number;
}

const adminTableSlice = createSlice({
  name: "adminTable",
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    setCurrentPage: (state, action: PayloadAction<number>) => {
      state.currentPage = action.payload;
    },
    setRowsPerPage: (state, action: PayloadAction<number>) => {
      state.rowsPerPage = action.payload;
      state.currentPage = 1;  
    },
    setFilters: (state, action: PayloadAction<Partial<AdminTableState['filters']>>) => {
      const newFilters: AdminTableState['filters'] = {};
      
      Object.entries(action.payload).forEach(([key, value]) => {
        if (value && value.toString().trim()) {
          newFilters[key as keyof AdminTableState['filters']] = value;
        }
      });
      
      state.filters = newFilters;
      state.currentPage = 1; 
    },
    clearFilters: (state) => {
      state.filters = {};
      state.currentPage = 1;
    },
    clearSearch: (state) => {
      delete state.filters.search;
      state.currentPage = 1;
    },
    setTenantId: (state, action: PayloadAction<string>) => {
      state.tenantId = action.payload;
    },
    setAdmins: (state, action: PayloadAction<AdminsResponse>) => {
      state.admins = action.payload.items;
      state.totalCount = action.payload.total_count;
      state.currentPage = action.payload.page;
      state.error = null;
    },
    addAdmin: (state, action: PayloadAction<Admin>) => {
      state.admins.unshift(action.payload);
      state.totalCount += 1;
    },
    updateAdmin: (state, action: PayloadAction<Admin>) => {
      const index = state.admins.findIndex(admin => admin.admin_id === action.payload.admin_id);
      if (index !== -1) {
        state.admins[index] = {
          ...state.admins[index],
          ...action.payload,
          updated_at: Math.floor(Date.now() / 1000)
        };
      }
    },
    removeAdmin: (state, action: PayloadAction<string>) => {
      state.admins = state.admins.filter(admin => admin.admin_id !== action.payload);
      state.totalCount -= 1;
    },
    addAdminOptimistic: (state, action: PayloadAction<Admin>) => {
      state.admins.unshift(action.payload);
      state.totalCount += 1;
    },
    updateAdminOptimistic: (state, action: PayloadAction<Admin>) => {
      const index = state.admins.findIndex(admin => admin.admin_id === action.payload.admin_id);
      if (index !== -1) {
        state.admins[index] = action.payload;
      }
    },
    removeAdminOptimistic: (state, action: PayloadAction<string>) => {
      state.admins = state.admins.filter(admin => admin.admin_id !== action.payload);
      state.totalCount -= 1;
    },
  },
});

export const {
  setLoading,
  setError,
  setCurrentPage,
  setRowsPerPage,
  setFilters,
  clearFilters,
  clearSearch,
  setTenantId,
  setAdmins,
  addAdmin,
  updateAdmin,
  removeAdmin,
  addAdminOptimistic,
  updateAdminOptimistic,
  removeAdminOptimistic,
} = adminTableSlice.actions;

export default adminTableSlice.reducer;