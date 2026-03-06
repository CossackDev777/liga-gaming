import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface PaymentConfigModalState {
    isOpen: boolean;
    type: 'enable' | 'disable' | 'success';
    paymentType: 'fiat' | 'crypto';
    finalPaymentTypes: {
        accepts_fiat: boolean;
        accepts_crypto: boolean;
    };
}

const initialState: PaymentConfigModalState = {
    isOpen: false,
    type: 'enable',
    paymentType: 'fiat',
    finalPaymentTypes: {
        accepts_fiat: false,
        accepts_crypto: false,
    },
};

const paymentConfigModalSlice = createSlice({
    name: 'paymentConfigModal',
    initialState,
    reducers: {
        openModal: (
            state,
            action: PayloadAction<{
                type: 'enable' | 'disable' | 'success';
                paymentType: 'fiat' | 'crypto';
                finalPaymentTypes: {
                    accepts_fiat: boolean;
                    accepts_crypto: boolean;
                };
            }>,
        ) => {
            state.isOpen = true;
            state.type = action.payload.type;
            state.paymentType = action.payload.paymentType;
            state.finalPaymentTypes = action.payload.finalPaymentTypes;
        },
        closeModal: (state) => {
            state.isOpen = false;
        },
        resetModal: (state) => {
            state.isOpen = false;
            state.type = 'enable';
            state.paymentType = 'fiat';
            state.finalPaymentTypes = {
                accepts_fiat: false,
                accepts_crypto: false,
            };
        },
    },
});

export const { openModal, closeModal, resetModal } = paymentConfigModalSlice.actions;

export default paymentConfigModalSlice.reducer;
