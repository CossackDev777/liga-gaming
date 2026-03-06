import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { PaymentGatewayDetail, GatewayConfiguration } from '@/types/paymentTypes';

interface GatewayModalState {
    isOpen: boolean;
    loading: boolean;
    error: string | null;
    isDirty: boolean;
    mode: 'add' | 'edit';
    gatewayData: Partial<PaymentGatewayDetail>;
    gatewayId?: string;
    tenantId: string;
}

const defaultConfiguration: GatewayConfiguration = {
    api_mode: 'production',
    webhook_enabled: false,
    required_fields: [],
    optional_fields: [],
    field_descriptions: {},
};

const initialGatewayData: Partial<PaymentGatewayDetail> = {
    gateway_name: '',
    gateway_code: '',
    provider: '',
    type: 'fiat',
    currency: '',
    flow_type: 'SDK',
    adapter_class: '',
    logo_url: '',
    payment_options: [],
    configuration: defaultConfiguration,
    limits: {
        min_amount: 0,
        max_amount: 0,
        daily_limit: 0,
    },
    status: 'active',
};

const initialState: GatewayModalState = {
    isOpen: false,
    loading: false,
    error: null,
    isDirty: false,
    mode: 'add',
    gatewayData: initialGatewayData,
    gatewayId: undefined,
    tenantId: '',
};

const gatewayModalSlice = createSlice({
    name: 'gatewayModal',
    initialState,
    reducers: {
        openModal: (
            state,
            action: PayloadAction<{
                mode: 'add' | 'edit';
                gatewayData?: Partial<PaymentGatewayDetail>;
                gatewayId?: string;
                tenantId: string;
            }>,
        ) => {
            state.isOpen = true;
            state.mode = action.payload.mode;
            state.gatewayData = action.payload.gatewayData || initialGatewayData;
            state.gatewayId = action.payload.gatewayId;
            state.tenantId = action.payload.tenantId;
            state.isDirty = false;
            state.error = null;
        },
        closeModal: (state) => {
            state.isOpen = false;
            state.gatewayData = initialGatewayData;
            state.gatewayId = undefined;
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
        setGatewayData: (state, action: PayloadAction<Partial<PaymentGatewayDetail>>) => {
            state.gatewayData = action.payload;
        },
    },
});

export const { openModal, closeModal, setMode, setIsDirty, setLoading, setError, setGatewayData } =
    gatewayModalSlice.actions;

export default gatewayModalSlice.reducer;
