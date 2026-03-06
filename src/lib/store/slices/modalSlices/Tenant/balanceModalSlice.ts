import { createSlice } from "@reduxjs/toolkit";
import { BalanceModalState, Balance } from "@/types/tenantTypes";

const initialBalanceData: Balance = {
    tenant_id: '',
    balances: [],
    total_usd_equivalent: 0,
    recent_transactions: {
        items: [],
        page: 1,
        page_size: 10,
        total_count: 1,
        total_pages: 1,
    }
};

const initialState: BalanceModalState = {
    isOpen: false,
    loading: false,
    isDirty: false,
    balanceData: initialBalanceData
};

const balanceModalSlice = createSlice({
    name: "addBalanceModal",
    initialState,
    reducers: {
        openModal: (state) => {
            state.isOpen = true;
        },
        closeModal: (state) => {
            state.isOpen = false;
        },
        setBalanceData: (state, action) => {
            state.balanceData = action.payload
        },
        setIsDirty: (state, action) => {
            state.isDirty = action.payload;
        },
        setLoading: (state, action) => {
            state.loading = action.payload;
        },
    },
});

export const { openModal, closeModal, setLoading, setBalanceData, setIsDirty } = balanceModalSlice.actions;
export default balanceModalSlice.reducer;
