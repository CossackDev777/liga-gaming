import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Admin } from '@/data/mock/User/adminTableData';

interface AdminModalState {
    isOpen: boolean;
    loading: boolean;
    error: string | null;
    isDirty: boolean;
    mode: 'add' | 'edit';
    adminData: Partial<Admin>;
    adminId?: string;
}

const initialAdminData: Partial<Admin> = {
    username: '',
    nickname: '',
    contact: {
        email: '',
        phone: '',
    },
    currency: 'USD',
    balance: 0,
    is_2fa_enabled: false,
    is_ip_whitelist_enabled: false,
    whitelist_ips: [],
    remarks: '',
    permission_template: {
        template_id: '',
        template_name: '',
        permissions_count: 0,
    },
    permissions: [],
    status: 'ACTIVE',
};

const initialState: AdminModalState = {
    isOpen: false,
    loading: false,
    error: null,
    isDirty: false,
    mode: 'add',
    adminData: initialAdminData,
    adminId: undefined,
};

const adminModalSlice = createSlice({
    name: 'adminModal',
    initialState,
    reducers: {
        openModal: (
            state,
            action: PayloadAction<{
                mode: 'add' | 'edit';
                adminData?: Partial<Admin>;
                adminId?: string;
            }>,
        ) => {
            state.isOpen = true;
            state.mode = action.payload.mode;
            state.adminData = action.payload.adminData || initialAdminData;
            state.adminId = action.payload.adminId;
            state.isDirty = false;
            state.error = null;
        },
        closeModal: (state) => {
            state.isOpen = false;
            state.adminData = initialAdminData;
            state.adminId = undefined;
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
        setAdminData: (state, action: PayloadAction<Partial<Admin>>) => {
            state.adminData = action.payload;
        },
    },
});

export const { openModal, closeModal, setMode, setIsDirty, setLoading, setError, setAdminData } =
    adminModalSlice.actions;

export default adminModalSlice.reducer;
