import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { GatewayWithConfig } from '@/types/paymentTypes';

interface GatewayConfigModalState {
    isOpen: boolean;
    loading: boolean;
    error: string | null;
    isDirty: boolean;
    gatewayConfig: GatewayWithConfig | null;
    gatewayId?: string;
}

const initialState: GatewayConfigModalState = {
    isOpen: false,
    loading: false,
    error: null,
    isDirty: false,
    gatewayConfig: null,
    gatewayId: undefined,
};

const gatewayConfigModalSlice = createSlice({
    name: 'gatewayConfigModal',
    initialState,
    reducers: {
        openModal: (
            state,
            action: PayloadAction<{
                gatewayConfig: GatewayWithConfig;
                gatewayId: string;
            }>,
        ) => {
            state.isOpen = true;
            state.gatewayConfig = action.payload.gatewayConfig;
            state.gatewayId = action.payload.gatewayId;
            state.isDirty = false;
            state.error = null;
        },
        closeModal: (state) => {
            state.isOpen = false;
            state.gatewayConfig = null;
            state.gatewayId = undefined;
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
        setGatewayConfig: (state, action: PayloadAction<GatewayWithConfig>) => {
            state.gatewayConfig = action.payload;
        },
    },
});

export const { openModal, closeModal, setIsDirty, setLoading, setError, setGatewayConfig } =
    gatewayConfigModalSlice.actions;

export default gatewayConfigModalSlice.reducer;
