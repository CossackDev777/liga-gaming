import { createSlice } from "@reduxjs/toolkit";
import { AgentAddDataType, AgentAddModalState } from "@/types/agentTypes";

const initialAgentData: Partial<AgentAddDataType> = {
    code: "",
    name: "",
    parent_id: "",
    contact: {
        email: "",
        phone: "",
    },
    whitelist_ips: [],
    initial_credit_transfer: 0,
    initial_balance_currency: "",
    pt_template_id: "",
    agent_username: "",
    agent_password: ""
};

const initialState: AgentAddModalState = {
    isOpen: false,
    loading: false,
    isDirty: false,
    error: null,
    agentData: initialAgentData,
};

const agentAddModalSlice = createSlice({
    name: "agentAddModal",
    initialState,
    reducers: {
        openModal: (state) => {
            state.isOpen = true;
        },
        closeModal: (state) => {
            state.isOpen = false;
        },
        setLoading: (state, action) => {
            state.loading = action.payload;
        },
        setIsDirty: (state, action) => {
            state.isDirty = action.payload;
        },
    },
});

export const { openModal, closeModal, setLoading, setIsDirty } = agentAddModalSlice.actions;
export default agentAddModalSlice.reducer;
