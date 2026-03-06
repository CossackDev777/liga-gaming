import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface PaymentModalState {
    isOpen: boolean;
    mode: 'add' | 'edit';
    label: string;
    icon: string | File | null;
    id?: string;
}

const initialState: PaymentModalState = {
    isOpen: false,
    mode: 'add',
    label: '',
    icon: null,
};

export type PaymentModalField = keyof PaymentModalState;

export type UpdatePaymentPayload<F extends PaymentModalField = PaymentModalField> = {
    field: F;
    data: PaymentModalState[F];
};

const paymentModalSlice = createSlice({
    name: 'paymentModal',
    initialState,
    reducers: {
        openPaymentModal: (state, action: PayloadAction<Partial<PaymentModalState>>) => {
            return {
                ...state,
                isOpen: true,
                mode: action.payload.mode ?? 'add',
                label: action.payload.label ?? '',
                icon: action.payload.icon ?? null,
            };
        },

        closePaymentModal: () => initialState,

        updatePaymentModal: <F extends PaymentModalField>(
            state: PaymentModalState,
            action: PayloadAction<UpdatePaymentPayload<F>>,
        ) => {
            const { field, data } = action.payload;
            state[field] = data;
        },
    },
});

export const { openPaymentModal, closePaymentModal, updatePaymentModal } =
    paymentModalSlice.actions;

export default paymentModalSlice.reducer;
