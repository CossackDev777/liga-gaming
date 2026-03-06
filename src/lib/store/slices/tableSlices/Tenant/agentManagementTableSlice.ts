import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { GetAgentResponseType, AgentDataType } from '@/types/agentTypes';

const initialAgentData: AgentDataType = {
    id: '',
    code: '',
    name: '',
    type: '',
    status: '',
    parent: {
        id: '',
        name: '',
        type: ''
    },
    contact: {
        email: '',
        phone: ''
    },
    balance: 0,
    balance_currency: '',
    total_players: 0,
    pt_template_name: '',
    created_at: 0,
    last_login: 0
}
const initialState: GetAgentResponseType = {
    agents: [initialAgentData],
    summary: {
        total_agents: 0,
        total_balance: 0,
        total_players: 0
    },
    page: 0,
    page_size: 0,
    total_count: 0,
    total_pages: 0,
}
const agentManagementTableSlice = createSlice({
    name: 'agentManagementTable',
    initialState,
    reducers: {
        setAgentManagementTable(
            state,
            action: PayloadAction<AgentDataType[]>
        ) {
            state.agents = action.payload
        },
        addAgent(
            state,
            action: PayloadAction<AgentDataType>
        ) {
            state.agents.push(action.payload);
        },
        editAgent(state, action) {
            const index = state.agents.findIndex(
                (agent) => agent.id === action.payload.id
            );
            if (index !== -1) {
                state.agents[index].status = action.payload.status;
            }
        },
    }
})

export const {
    setAgentManagementTable,
    addAgent,
    editAgent
} = agentManagementTableSlice.actions;

export default agentManagementTableSlice.reducer;