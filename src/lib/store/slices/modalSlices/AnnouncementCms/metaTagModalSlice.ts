import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface MetaTagModalState {
    isOpen: boolean;
    mode: 'add' | 'edit';
    metaTagId: string | null;
    metaTagData?: {
        name: string;
        content: string;
    };
    refreshTrigger: boolean;
}

interface OpenModalPayload {
    mode: 'add' | 'edit';
    metaTagId?: string | null;
    metaTagData?: {
        name: string;
        content: string;
    };
}

const initialState: MetaTagModalState = {
    isOpen: false,
    mode: 'add',
    metaTagId: null,
    metaTagData: undefined,
    refreshTrigger: false,
};

const metaTagModalSlice = createSlice({
    name: 'metaTagModal',
    initialState,
    reducers: {
        openModal: (state, action: PayloadAction<OpenModalPayload>) => {
            state.isOpen = true;
            state.mode = action.payload.mode;
            state.metaTagId = action.payload.metaTagId ?? null;
            state.metaTagData = action.payload.metaTagData;
        },
        closeModal: (state) => {
            state.isOpen = false;
            state.mode = 'add';
            state.metaTagId = null;
            state.metaTagData = undefined;
        },
        triggerMetaTagTableRefresh: (state) => {
            state.refreshTrigger = !state.refreshTrigger;
        },
    },
});

export const { openModal, closeModal, triggerMetaTagTableRefresh } = metaTagModalSlice.actions;
export default metaTagModalSlice.reducer;
