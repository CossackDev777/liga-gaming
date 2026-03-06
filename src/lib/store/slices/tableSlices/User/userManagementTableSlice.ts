import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { User } from '@/data/mock/User/userTableData';

interface UserTableFilterState {
  search?: string;
  status?: string;
  role?: string;
  riskLevel?: string;
  referred?: string;
  currency?: string;
  registrationTimeFrom?: string;
  lastLoginTimeFrom?: string;
  sort?: string;
  order?: string;
}

interface UserTableState {
  users: User[];
  loading: boolean;
  error: string | null;
  currentPage: number;
  totalCount: number;
  totalPages: number;
  rowsPerPage: number;
  filters: UserTableFilterState;
  tenantId: string;
}

const initialState: UserTableState = {
  users: [],
  loading: false,
  error: null,
  currentPage: 1,
  totalCount: 0,
  totalPages: 1,
  rowsPerPage: 10,
  filters: {},
  tenantId: '',
};

const userTableSlice = createSlice({
  name: 'userTable',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    setUsers: (state, action: PayloadAction<User[]>) => {
      state.users = action.payload;
    },
    addUser: (state, action: PayloadAction<User>) => {
      const newUser = action.payload;

      const existingIndex = state.users.findIndex((user) => user.user_id === newUser.user_id);

      if (existingIndex === -1) {
        state.users.unshift(newUser);
        state.totalCount += 1;
      }
    },
    updateUser: (state, action: PayloadAction<User>) => {
      const index = state.users.findIndex((user) => user.user_id === action.payload.user_id);
      if (index !== -1) {
        state.users[index] = {
          ...state.users[index],
          ...action.payload,
        };
      }
    },
    deleteUser: (state, action: PayloadAction<string>) => {
      state.users = state.users.filter((user) => user.user_id !== action.payload);
      state.totalCount = Math.max(0, state.totalCount - 1);
    },
    setPagination: (
      state,
      action: PayloadAction<{
        currentPage: number;
        totalCount: number;
        totalPages: number;
        rowsPerPage?: number;
      }>,
    ) => {
      state.currentPage = action.payload.currentPage;
      state.totalCount = action.payload.totalCount;
      state.totalPages = action.payload.totalPages;
      if (action.payload.rowsPerPage) {
        state.rowsPerPage = action.payload.rowsPerPage;
      }
    },
    setCurrentPage: (state, action: PayloadAction<number>) => {
      state.currentPage = action.payload;
    },
    setRowsPerPage: (state, action: PayloadAction<number>) => {
      state.rowsPerPage = action.payload;
      state.currentPage = 1;
    },
    setFilters: (state, action: PayloadAction<Partial<UserTableFilterState>>) => {
      const newFilters: UserTableFilterState = {};

      Object.entries(action.payload).forEach(([key, value]) => {
        if (value && value.toString().trim()) {
          newFilters[key as keyof UserTableFilterState] = value;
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
    addUserOptimistic: (state, action: PayloadAction<User>) => {
      state.users.unshift(action.payload);
      state.totalCount += 1;
    },
    updateUserOptimistic: (state, action: PayloadAction<User>) => {
      const index = state.users.findIndex((user) => user.user_id === action.payload.user_id);
      if (index !== -1) {
        state.users[index] = action.payload;
      }
    },
    removeUserOptimistic: (state, action: PayloadAction<string>) => {
      state.users = state.users.filter((user) => user.user_id !== action.payload);
      state.totalCount -= 1;
    },
  },
});

export const {
  setLoading,
  setError,
  setUsers,
  addUser,
  updateUser,
  deleteUser,
  setPagination,
  setCurrentPage,
  setRowsPerPage,
  setFilters,
  clearFilters,
  clearSearch,
  setTenantId,
  addUserOptimistic,
  updateUserOptimistic,
  removeUserOptimistic,
} = userTableSlice.actions;

export default userTableSlice.reducer;
