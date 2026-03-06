import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { BankBookEntry } from '@/data/mock/Payment/bankBookData';

interface BankBookEntriesState {
  entries: BankBookEntry[];
  loading: boolean;
  error: string | null;
  currentPage: number;
  totalPages: number;
  totalCount: number;
  pageSize: number;
  isReconcileMode: boolean;
  selectedEntries: string[];
  isSaving: boolean;
  summaryStats: {
    totalDeposit: number;
    totalWithdrawal: number;
    totalDebit: number;
    totalCredit: number;
    netChanges: number;
  };
}

const initialState: BankBookEntriesState = {
  entries: [],
  loading: false,
  error: null,
  currentPage: 1,
  totalPages: 1,
  totalCount: 0,
  pageSize: 10,
  isReconcileMode: false,
  selectedEntries: [],
  isSaving: false,
  summaryStats: {
    totalDeposit: 0,
    totalWithdrawal: 0,
    totalDebit: 0,
    totalCredit: 0,
    netChanges: 0,
  },
};

const bankBookEntriesSlice = createSlice({
  name: 'bankBookEntries',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    setEntries: (state, action: PayloadAction<BankBookEntry[]>) => {
      state.entries = action.payload;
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
    setSummaryStats: (
      state,
      action: PayloadAction<{
        totalDeposit: number;
        totalWithdrawal: number;
        totalDebit: number;
        totalCredit: number;
        netChanges: number;
      }>,
    ) => {
      state.summaryStats = action.payload;
    },
    setReconcileMode: (state, action: PayloadAction<boolean>) => {
      state.isReconcileMode = action.payload;
      if (!action.payload) {
        state.selectedEntries = [];
      }
    },
    setSelectedEntries: (state, action: PayloadAction<string[]>) => {
      state.selectedEntries = action.payload;
    },
    toggleEntrySelection: (state, action: PayloadAction<string>) => {
      const entryId = action.payload;
      const index = state.selectedEntries.indexOf(entryId);
      if (index === -1) {
        state.selectedEntries.push(entryId);
      } else {
        state.selectedEntries.splice(index, 1);
      }
    },
    selectAllUnreconciled: (state) => {
      const unreconciledEntries = state.entries.filter((entry) => !entry.reconciled);
      state.selectedEntries = unreconciledEntries.map((entry) => entry.transaction_id);
    },
    deselectAll: (state) => {
      state.selectedEntries = [];
    },
    setSaving: (state, action: PayloadAction<boolean>) => {
      state.isSaving = action.payload;
    },
    updateEntriesReconciliation: (state, action: PayloadAction<string[]>) => {
      const reconciledIds = action.payload;
      state.entries = state.entries.map((entry) =>
        reconciledIds.includes(entry.transaction_id) ? { ...entry, reconciled: true } : entry,
      );
    },
    clearState: () => {
      return initialState;
    },
  },
});

export const {
  setLoading,
  setError,
  setEntries,
  setPagination,
  setCurrentPage,
  setPageSize,
  setSummaryStats,
  setReconcileMode,
  setSelectedEntries,
  toggleEntrySelection,
  selectAllUnreconciled,
  deselectAll,
  setSaving,
  updateEntriesReconciliation,
  clearState,
} = bankBookEntriesSlice.actions;

export default bankBookEntriesSlice.reducer;
