import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Session } from "@/data/api/User/memberSessionTable";

interface SessionTableState {
  sessions: Session[];
  loading: boolean;
  error: string | null;
  currentPage: number;
  totalCount: number;
  rowsPerPage: number;
  tenantId: string;
  userId: string;
}

const initialState: SessionTableState = {
  sessions: [],
  loading: false,
  error: null,
  currentPage: 1,
  totalCount: 0,
  rowsPerPage: 10,
  tenantId: "",
  userId: "",
};

const sessionTableSlice = createSlice({
  name: "sessionTable",
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    setSessions: (state, action: PayloadAction<Session[]>) => {
      state.sessions = action.payload;
    },
    setSessionsWithCount: (state, action: PayloadAction<{ sessions: Session[]; totalCount: number }>) => {
      state.sessions = action.payload.sessions;
      state.totalCount = action.payload.totalCount;
    },
    removeSession: (state, action: PayloadAction<string>) => {
      state.sessions = state.sessions.filter(session => session.session_id !== action.payload);
      state.totalCount = Math.max(0, state.totalCount - 1);
    },
    clearAllSessions: (state) => {
      state.sessions = [];
      state.totalCount = 0;
    },
    setCurrentPage: (state, action: PayloadAction<number>) => {
      state.currentPage = action.payload;
    },
    setRowsPerPage: (state, action: PayloadAction<number>) => {
      state.rowsPerPage = action.payload;
      state.currentPage = 1;
    },
    setTenantId: (state, action: PayloadAction<string>) => {
      state.tenantId = action.payload;
    },
    setUserId: (state, action: PayloadAction<string>) => {
      state.userId = action.payload;
    },
    clearSessions: (state) => {
      state.sessions = [];
      state.totalCount = 0;
    },
    removeSessionOptimistic: (state, action: PayloadAction<string>) => {
      state.sessions = state.sessions.filter(session => session.session_id !== action.payload);
      state.totalCount = Math.max(0, state.totalCount - 1);
    },
    clearAllSessionsOptimistic: (state) => {
      state.sessions = [];
      state.totalCount = 0;
    },
  },
});

export const {
  setLoading,
  setError,
  setSessions,
  setSessionsWithCount,
  removeSession,
  clearAllSessions,
  setCurrentPage,
  setRowsPerPage,
  setTenantId,
  setUserId,
  clearSessions,
  removeSessionOptimistic,
  clearAllSessionsOptimistic,
} = sessionTableSlice.actions;

export default sessionTableSlice.reducer;