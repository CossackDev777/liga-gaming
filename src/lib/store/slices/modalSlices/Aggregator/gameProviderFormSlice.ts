import { createSlice, PayloadAction } from '@reduxjs/toolkit';

type ViewMode = 'list' | 'add' | 'edit';

interface GameProviderFormState {
    viewMode: ViewMode;
    editProviderId: string | null;
    isDirty: boolean;
}

const initialState: GameProviderFormState = {
    viewMode: 'list',
    editProviderId: null,
    isDirty: false,
};

const gameProviderFormSlice = createSlice({
    name: 'gameProviderForm',
    initialState,
    reducers: {
        setViewMode: (state, action: PayloadAction<ViewMode>) => {
            state.viewMode = action.payload;
        },
        setEditProviderId: (state, action: PayloadAction<string | null>) => {
            state.editProviderId = action.payload;
        },
        setIsDirty: (state, action: PayloadAction<boolean>) => {
            state.isDirty = action.payload;
        },
        openAddMode: (state) => {
            state.viewMode = 'add';
            state.editProviderId = null;
            state.isDirty = false;
        },
        openEditMode: (state, action: PayloadAction<string>) => {
            state.viewMode = 'edit';
            state.editProviderId = action.payload;
            state.isDirty = false;
        },
        backToList: (state) => {
            state.viewMode = 'list';
            state.editProviderId = null;
            state.isDirty = false;
        },
    },
});

export const { setViewMode, setEditProviderId, setIsDirty, openAddMode, openEditMode, backToList } =
    gameProviderFormSlice.actions;

export default gameProviderFormSlice.reducer;
