import { createSlice, PayloadAction } from '@reduxjs/toolkit';

import { Blacklist } from '@/types/blacklistManagementTypes';

interface BlacklistModalState {
    isOpen: boolean;
    isDirty: boolean;
    mode: 'add' | 'edit';
    blacklistData: Blacklist | null;
    refreshTrigger: number;
}

const initialState: BlacklistModalState = {
    isOpen: false,
    isDirty: false,
    mode: 'add',
    blacklistData: null,
    refreshTrigger: 0,
};

const blacklistModalSlice = createSlice({
    name: 'blacklistModal',
    initialState,
    reducers: {
        openModal: (state) => {
            state.isOpen = true;
        },
        closeModal: (state) => {
            state.isOpen = false;
            state.isDirty = false;
        },
        setIsDirty: (state, action: PayloadAction<boolean>) => {
            state.isDirty = action.payload;
        },
        setMode: (state, action: PayloadAction<'add' | 'edit'>) => {
            state.mode = action.payload;
        },
        setBlacklistData: (state, action: PayloadAction<Blacklist | null>) => {
            state.blacklistData = action.payload;
        },
        incrementRefreshTrigger: (state) => {
            state.refreshTrigger += 1;
        },
        resetModal: (state) => {
            state.mode = 'add';
            state.blacklistData = null;
            state.isDirty = false;
        },
    },
});

export const {
    openModal,
    closeModal,
    setIsDirty,
    setMode,
    setBlacklistData,
    incrementRefreshTrigger,
    resetModal,
} = blacklistModalSlice.actions;

export default blacklistModalSlice.reducer;
