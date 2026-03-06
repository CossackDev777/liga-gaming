import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface FixContentItem {
    id: string;
    page: string;
    page_id: string;
    title_eng: string;
    title_th: string;
    eng_status: 'Configured' | 'Not Configured';
    th_status: 'Configured' | 'Not Configured';
    updated_at: string;
    updated_by: string;
}

export interface FixContentState {
    contents: FixContentItem[];
}

const initialItem: FixContentItem = {
    id: '',
    page: '',
    page_id: '',
    title_eng: '',
    title_th: '',
    eng_status: 'Not Configured',
    th_status: 'Not Configured',
    updated_at: '',
    updated_by: '',
};

const initialState: FixContentState = {
    contents: [initialItem],
};

const fixContentSlice = createSlice({
    name: 'fixContent',
    initialState,
    reducers: {
        setFixContentTable(state, action: PayloadAction<FixContentItem[]>) {
            state.contents = action.payload;
        },

        addFixContent(state, action: PayloadAction<FixContentItem>) {
            state.contents.push(action.payload);
        },

        deleteFixContent(state, action: PayloadAction<string>) {
            state.contents = state.contents.filter((item) => item.id !== action.payload);
        },

        editFixContent(state, action: PayloadAction<FixContentItem>) {
            const index = state.contents.findIndex((item) => item.id === action.payload.id);
            if (index !== -1) {
                state.contents[index] = {
                    ...state.contents[index],
                    ...action.payload,
                };
            }
        },
    },
});

export const { setFixContentTable, addFixContent, deleteFixContent, editFixContent } =
    fixContentSlice.actions;

export default fixContentSlice.reducer;
