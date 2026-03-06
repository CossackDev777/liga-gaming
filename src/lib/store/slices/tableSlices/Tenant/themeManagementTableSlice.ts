import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Theme, ThemeManagementTableDataInterface } from '@/types/themeTypes';

const initialValue: Theme = {
    id: '',
    name: '',
    description: '',
    application_endpoint: '',
    created_at: 0,
    updated_at: 0,
};

const initialState: ThemeManagementTableDataInterface = {
    themes: [initialValue],
};

const themeManagementTableSlice = createSlice({
    name: 'themeManagementTable',
    initialState,
    reducers: {
        setThemeManagementTable(state, action: PayloadAction<Theme[]>) {
            state.themes = action.payload;
        },
        addTheme(state, action: PayloadAction<Theme>) {
            state.themes.push(action.payload);
        },
        deleteTheme(
            state,
            action: PayloadAction<string>, // Pass the theme id
        ) {
            state.themes = state.themes.filter((theme) => theme.id !== action.payload);
        },
        editTheme(state, action: PayloadAction<Theme>) {
            const index = state.themes.findIndex((theme) => theme.id === action.payload.id);
            if (index !== -1) {
                state.themes[index] = {
                    ...state.themes[index],
                    ...action.payload,
                };
            }
        },
    },
});

export const { setThemeManagementTable, addTheme, deleteTheme, editTheme } =
    themeManagementTableSlice.actions;

export default themeManagementTableSlice.reducer;
