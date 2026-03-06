import { createSlice } from "@reduxjs/toolkit";
import { AgentConfigurationState } from "@/types/agentTypes";

const initialState: AgentConfigurationState = {
    isDirty: false,
    isOnBack: false,
    ptTemplateId: '',
    ptTemplateName: '',
};
const agentConfigurationSlice = createSlice({
    name: "agentConfiguration",
    initialState,
    reducers: {
        setIsDirty: (state, action) => {
            state.isDirty = action.payload;
        },
        setIsOnBack: (state, action) => {
            state.isOnBack = action.payload;
        },
        setPtTemplateId: (state, action) => {
            state.ptTemplateId = action.payload
        },
        setPtTemplateName: (state, action) => {
            state.ptTemplateName = action.payload
        }
    },
});

export const { setIsDirty, setIsOnBack, setPtTemplateId, setPtTemplateName } = agentConfigurationSlice.actions;
export default agentConfigurationSlice.reducer;
