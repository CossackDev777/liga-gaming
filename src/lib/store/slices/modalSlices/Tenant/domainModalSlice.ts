import { createSlice } from '@reduxjs/toolkit';
import { DomainDataType } from '@/types/domainTypes';

interface DomainModalState {
    isOpen: boolean;
    mode: 'add' | 'edit';
    loading?: boolean;
    isDirty?: boolean;
    error?: string | null;
    domainData: DomainDataType;
}

const initialDomainData: DomainDataType = {
    domain_id: '',
    domain: '',
    type: 'primary',
    cloudflare_account_id: '',
    default_affiliate_code: '',
    redirect_url: '',
    allowed_countries: [],
};

const initialState: DomainModalState = {
    isOpen: false,
    loading: false,
    isDirty: false,
    error: null,
    mode: 'add',
    domainData: initialDomainData,
};

const domainModalSlice = createSlice({
    name: 'domainModal',
    initialState,
    reducers: {
        openModal: (state) => {
            state.isOpen = true;
        },
        closeModal: (state) => {
            state.isOpen = false;
        },
        setLoading: (state, action) => {
            state.loading = action.payload;
        },
        setIsDirty: (state, action) => {
            state.isDirty = action.payload;
        },
        setDomainData: (state, action) => {
            state.domainData = action.payload;
        },
        setMode: (state, action) => {
            state.mode = action.payload;
        },
    },
});

export const { openModal, closeModal, setLoading, setIsDirty, setDomainData, setMode } =
    domainModalSlice.actions;
export default domainModalSlice.reducer;
