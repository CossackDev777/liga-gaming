import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { StructureDataRow, StructureDataModalData } from '@/types/structureDataTypes';

interface StructureDataModalState {
    isOpen: boolean;
    mode: 'add' | 'edit';
    structureDataId: string | null;
    structureData: StructureDataModalData | null;
    isDirty: boolean;
    refreshTrigger: boolean;
}

const initialState: StructureDataModalState = {
    isOpen: false,
    mode: 'add',
    structureDataId: null,
    structureData: null,
    isDirty: false,
    refreshTrigger: false,
};

const structureDataModalSlice = createSlice({
    name: 'structureDataModal',
    initialState,
    reducers: {
        openModal: (
            state,
            action: PayloadAction<{
                mode: 'add' | 'edit';
                structureDataId: string | null;

                structureData?: StructureDataModalData | StructureDataRow | null;
            }>,
        ) => {
            state.isOpen = true;
            state.mode = action.payload.mode;
            state.structureDataId = action.payload.structureDataId;
            state.structureData = action.payload.structureData || null;
            state.isDirty = false;
        },

        closeModal: (state) => {
            state.isOpen = false;
            state.mode = 'add';
            state.structureDataId = null;
            state.structureData = null;
            state.isDirty = false;
        },

        setDirty: (state, action: PayloadAction<boolean>) => {
            state.isDirty = action.payload;
        },

        triggerStructureDataTableRefresh: (state) => {
            state.refreshTrigger = !state.refreshTrigger;
        },
    },
});

export const { openModal, closeModal, setDirty, triggerStructureDataTableRefresh } =
    structureDataModalSlice.actions;

export default structureDataModalSlice.reducer;
