import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { PaymentConfig, QuickDepositConfig } from '@/types/paymentTypes';

export interface PaymentConfigState {
    config: PaymentConfig | null;
    quickDeposits: QuickDepositConfig[];
    loading: boolean;
    error: string | null;
    tenantId: string | null;
    tenantName: string | null;
    lastUpdated: number | null;
    updatedBy: string | null;
    updating: boolean;
    activeTab: 'deposit' | 'withdrawal';
}

const initialState: PaymentConfigState = {
    config: null,
    quickDeposits: [],
    loading: false,
    error: null,
    tenantId: null,
    tenantName: null,
    lastUpdated: null,
    updatedBy: null,
    updating: false,
    activeTab: 'deposit',
};

const paymentConfigSlice = createSlice({
    name: 'paymentConfig',
    initialState,
    reducers: {
        setLoading: (state, action: PayloadAction<boolean>) => {
            state.loading = action.payload;
        },
        setUpdating: (state, action: PayloadAction<boolean>) => {
            state.updating = action.payload;
        },
        setError: (state, action: PayloadAction<string | null>) => {
            state.error = action.payload;
        },
        setConfig: (
            state,
            action: PayloadAction<{
                config: PaymentConfig;
                tenantId: string;
                tenantName: string;
                lastUpdated: number;
                updatedBy: string;
            }>,
        ) => {
            state.config = action.payload.config;
            state.tenantId = action.payload.tenantId;
            state.tenantName = action.payload.tenantName;
            state.lastUpdated = action.payload.lastUpdated;
            state.updatedBy = action.payload.updatedBy;
        },
        setQuickDeposits: (state, action: PayloadAction<QuickDepositConfig[]>) => {
            state.quickDeposits = action.payload;
        },
        updateQuickDepositAmounts: (
            state,
            action: PayloadAction<{
                currency: string;
                amounts: number[];
            }>,
        ) => {
            const { currency, amounts } = action.payload;
            const existingConfigIndex = state.quickDeposits.findIndex(
                (config) => config.currency_id === currency,
            );

            if (existingConfigIndex >= 0) {
                state.quickDeposits[existingConfigIndex].amounts = amounts;
                state.quickDeposits[existingConfigIndex].updated_at = Math.floor(Date.now() / 1000);
            } else {
                state.quickDeposits.push({
                    tenant_quick_deposit_config_id: `qdc-${Date.now()}`,
                    currency_id: currency,
                    amounts,
                    updated_at: Math.floor(Date.now() / 1000),
                    updated_by: 'admin-123',
                });
            }
        },
        setActiveTab: (state, action: PayloadAction<'deposit' | 'withdrawal'>) => {
            state.activeTab = action.payload;
        },
        updateDepositAutoApproval: (state, action: PayloadAction<boolean>) => {
            if (state.config) {
                state.config.deposit.auto_approval.enabled = action.payload;
            }
        },
        updateWithdrawalAutoApproval: (state, action: PayloadAction<boolean>) => {
            if (state.config) {
                state.config.withdrawal.auto_approval.enabled = action.payload;
            }
        },
        updateDepositField: (
            state,
            action: PayloadAction<{
                currency: string;
                field: 'min_amount' | 'max_amount' | 'daily_limit';
                value: number;
            }>,
        ) => {
            if (state.config) {
                const { currency, field, value } = action.payload;
                state.config.deposit[field][currency] = value;
            }
        },
        updateWithdrawalField: (
            state,
            action: PayloadAction<{
                currency: string;
                field: 'min_amount' | 'max_amount' | 'daily_limit' | 'require_kyc_above';
                value: number;
            }>,
        ) => {
            if (state.config) {
                const { currency, field, value } = action.payload;
                state.config.withdrawal[field][currency] = value;
            }
        },
        updateDepositThreshold: (
            state,
            action: PayloadAction<{
                currency: string;
                value: number;
            }>,
        ) => {
            if (state.config) {
                const { currency, value } = action.payload;
                if (value > 0) {
                    state.config.deposit.auto_approval.threshold[currency] = value;
                } else {
                    delete state.config.deposit.auto_approval.threshold[currency];
                }
            }
        },
        updateWithdrawalThreshold: (
            state,
            action: PayloadAction<{
                currency: string;
                value: number;
            }>,
        ) => {
            if (state.config) {
                const { currency, value } = action.payload;
                if (value > 0) {
                    state.config.withdrawal.auto_approval.threshold[currency] = value;
                } else {
                    delete state.config.withdrawal.auto_approval.threshold[currency];
                }
            }
        },
        updateKycRequirement: (
            state,
            action: PayloadAction<{
                currency: string;
                enabled: boolean;
                threshold?: number;
            }>,
        ) => {
            if (state.config) {
                const { currency, enabled, threshold } = action.payload;
                if (enabled && threshold && threshold > 0) {
                    state.config.withdrawal.require_kyc_above[currency] = threshold;
                } else {
                    delete state.config.withdrawal.require_kyc_above[currency];
                }
            }
        },
        clearError: (state) => {
            state.error = null;
        },
        resetConfig: (state) => {
            state.config = null;
            state.quickDeposits = [];
            state.tenantId = null;
            state.tenantName = null;
            state.lastUpdated = null;
            state.updatedBy = null;
            state.error = null;
        },
    },
});

export const {
    setLoading,
    setUpdating,
    setError,
    setConfig,
    setQuickDeposits,
    updateQuickDepositAmounts,
    setActiveTab,
    updateDepositAutoApproval,
    updateWithdrawalAutoApproval,
    updateDepositField,
    updateWithdrawalField,
    updateDepositThreshold,
    updateWithdrawalThreshold,
    updateKycRequirement,
    clearError,
    resetConfig,
} = paymentConfigSlice.actions;

export default paymentConfigSlice.reducer;
