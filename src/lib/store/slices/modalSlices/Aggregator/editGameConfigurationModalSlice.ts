import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Game } from '@/types/aggregatorTypes';

interface EditGameConfigurationModalState {
    isOpen: boolean;
    loading: boolean;
    error: string | null;
    isDirty: boolean;
    game: Game | null;
    categoryId: string;
}

const initialState: EditGameConfigurationModalState = {
    isOpen: false,
    loading: false,
    error: null,
    isDirty: false,
    game: null,
    categoryId: '',
};

const editGameConfigurationModalSlice = createSlice({
    name: 'editGameConfigurationModal',
    initialState,
    reducers: {
        openModal: (
            state,
            action: PayloadAction<{
                game: Game;
                categoryId: string;
            }>,
        ) => {
            state.isOpen = true;
            state.game = action.payload.game;
            state.categoryId = action.payload.categoryId;
            state.isDirty = false;
            state.error = null;
        },
        closeModal: (state) => {
            state.isOpen = false;
            state.game = null;
            state.categoryId = '';
            state.isDirty = false;
            state.error = null;
        },
        setIsDirty: (state, action: PayloadAction<boolean>) => {
            state.isDirty = action.payload;
        },
        setLoading: (state, action: PayloadAction<boolean>) => {
            state.loading = action.payload;
        },
        setError: (state, action: PayloadAction<string | null>) => {
            state.error = action.payload;
        },
        setGame: (state, action: PayloadAction<Game>) => {
            state.game = action.payload;
        },
    },
});

export const { openModal, closeModal, setIsDirty, setLoading, setError, setGame } =
    editGameConfigurationModalSlice.actions;

export default editGameConfigurationModalSlice.reducer;
