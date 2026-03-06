import { User } from '@/data/mock/User/userTableData';
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface UserModalState {
    isOpen: boolean;
    loading: boolean;
    error: string | null;
    isDirty: boolean;
    mode: 'add' | 'edit';
    userData: Partial<User>;
    userId?: string;
}

const initialUserData: Partial<User> = {
    username: '',
    bank_info: {
        bank_name: '',
        bank_account_name: '',
        bank_account_number: '',
    },
    vip_level: 'A',
    currency: 'USD',
    risk_level: 'LOW',
    phone: '',
    email: '',
    address: '',
    remarks: '',
    tags: [],
    status: 'ACTIVE',
    kyc_status: 'PENDING',
};

const initialState: UserModalState = {
    isOpen: false,
    loading: false,
    error: null,
    isDirty: false,
    mode: 'add',
    userData: initialUserData,
    userId: undefined,
};

const userModalSlice = createSlice({
    name: 'userModal',
    initialState,
    reducers: {
        openModal: (
            state,
            action: PayloadAction<{
                mode: 'add' | 'edit';
                userData?: Partial<User>;
                userId?: string;
            }>,
        ) => {
            state.isOpen = true;
            state.mode = action.payload.mode;
            state.userData = action.payload.userData || initialUserData;
            state.userId = action.payload.userId;
            state.isDirty = false;
            state.error = null;
        },
        closeModal: (state) => {
            state.isOpen = false;
            state.userData = initialUserData;
            state.userId = undefined;
            state.isDirty = false;
            state.error = null;
        },
        setMode: (state, action: PayloadAction<'add' | 'edit'>) => {
            state.mode = action.payload;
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
        setUserData: (state, action: PayloadAction<Partial<User>>) => {
            state.userData = action.payload;
        },
    },
});

export const { openModal, closeModal, setMode, setIsDirty, setLoading, setError, setUserData } =
    userModalSlice.actions;

export default userModalSlice.reducer;
