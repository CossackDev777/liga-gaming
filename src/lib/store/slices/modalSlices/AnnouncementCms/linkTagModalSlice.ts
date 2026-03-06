import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { LinkTagRow } from '@/types/linktagTypes';

interface LinkTagModalData {
    rel?: string;
    type?: string;
    href?: string;
}

interface LinkTagModalState {
    isOpen: boolean;
    mode: 'add' | 'edit';
    linkTagId: string | null;
    linkTagData: LinkTagModalData | null;
    isDirty: boolean;
    refreshTrigger: boolean;
}

const initialState: LinkTagModalState = {
    isOpen: false,
    mode: 'add',
    linkTagId: null,
    linkTagData: null,
    isDirty: false,
    refreshTrigger: false,
};

const linkTagModalSlice = createSlice({
    name: 'linkTagModal',
    initialState,
    reducers: {
        openModal: (
            state,
            action: PayloadAction<{
                mode: 'add' | 'edit';
                linkTagId: string | null;
                linkTagData?: LinkTagModalData | LinkTagRow | null;
            }>,
        ) => {
            state.isOpen = true;
            state.mode = action.payload.mode;
            state.linkTagId = action.payload.linkTagId;
            state.linkTagData = action.payload.linkTagData || null;
            state.isDirty = false;
        },

        closeModal: (state) => {
            state.isOpen = false;
            state.mode = 'add';
            state.linkTagId = null;
            state.linkTagData = null;
            state.isDirty = false;
        },

        setDirty: (state, action: PayloadAction<boolean>) => {
            state.isDirty = action.payload;
        },

        triggerLinkTagTableRefresh: (state) => {
            state.refreshTrigger = !state.refreshTrigger;
        },
    },
});

export const { openModal, closeModal, setDirty, triggerLinkTagTableRefresh } =
    linkTagModalSlice.actions;

export default linkTagModalSlice.reducer;
