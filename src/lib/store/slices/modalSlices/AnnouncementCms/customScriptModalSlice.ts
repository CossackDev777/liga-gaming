import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { CustomScriptRow } from '@/types/customScriptTypes';

interface CustomScriptModalState {
    isOpen: boolean;
    customScriptId: string | null;
    customScriptData?: CustomScriptRow;
    refreshTrigger: boolean;
}

interface OpenModalPayload {
    customScriptId: string;
    customScriptData?: CustomScriptRow;
}

const initialState: CustomScriptModalState = {
    isOpen: false,
    customScriptId: null,
    customScriptData: undefined,
    refreshTrigger: false,
};

const customScriptModalSlice = createSlice({
    name: 'customScriptModal',
    initialState,
    reducers: {
        openModal: (state, action: PayloadAction<OpenModalPayload>) => {
            state.isOpen = true;
            state.customScriptId = action.payload.customScriptId ?? null;
            state.customScriptData = action.payload.customScriptData;
        },
        closeModal: (state) => {
            state.isOpen = false;
            state.customScriptId = null;
            state.customScriptData = undefined;
        },
        triggerCustomScriptTableRefresh: (state) => {
            state.refreshTrigger = !state.refreshTrigger;
        },
    },
});

export const { openModal, closeModal, triggerCustomScriptTableRefresh } =
    customScriptModalSlice.actions;
export default customScriptModalSlice.reducer;
