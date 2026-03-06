import { PtTemplate, PtManagementTableDataInterface } from '@/types/ptTypes';
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

const initialValue: PtTemplate = {
    id: '',
    name: '',
    description: '',
    pt_percentage_by_category: {},
    created_at: 0,
    updated_at: 0,
}

const initialState: PtManagementTableDataInterface = {
    ptTemplates: [initialValue],
};

const ptManagementTableSlice = createSlice({
    name: 'ptManagementTable',
    initialState,
    reducers: {
        setPtManagementTable(
            state,
            action: PayloadAction<PtTemplate[]>
        ) {
            state.ptTemplates = action.payload;
        },
        addPtTemplate(state, action) {
            state.ptTemplates.push(action.payload);
        },
        deletePtTemplate(state, action) {
            state.ptTemplates = state.ptTemplates.filter(
                (ptTemplate) => ptTemplate.id !== action.payload
            );
        },
        editPtTemplate(state, action) {
            const index = state.ptTemplates.findIndex(
                (ptTemplate) => ptTemplate.id === action.payload.id
            );

            if (index !== -1) {
                console.log("Editing ptTemplate at index:", index, "with payload:", action.payload);
                state.ptTemplates[index] = {
                    ...state.ptTemplates[index],
                    ...action.payload,
                };
            }
        },
    },
});

export const {
    setPtManagementTable,
    addPtTemplate,
    deletePtTemplate,
    editPtTemplate,
} = ptManagementTableSlice.actions;

export default ptManagementTableSlice.reducer;
