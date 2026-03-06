'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Formik, Form } from 'formik';
import { toast } from 'react-toastify';
import { Button } from '@/components/ui/button';
import { supportedCurrencies } from '@/data/mock/Payment/paymentConfigData';
import { fetchPaymentConfig, updatePaymentConfig } from '@/data/api/Payment/paymentConfigTable';
import { RootState } from '@/lib/store';
import {
    setLoading,
    setError,
    setConfig,
    setActiveTab,
    setUpdating,
    updateDepositAutoApproval,
    updateWithdrawalAutoApproval,
} from '@/lib/store/slices/tableSlices/Payment/paymentConfigSlice';
import DepositTable from '@/components/Tables/Payment/DepositTable';
import WithdrawalTable from '@/components/Tables/Payment/WithdrawalTable';

interface DepositData {
    currency: string;
    minAmount: string;
    maxAmount: string;
    dailyLimit: string;
    autoApprovalThreshold: string;
}

interface WithdrawalData {
    currency: string;
    minAmount: string;
    maxAmount: string;
    dailyLimit: string;
    requireKyc: boolean;
    kycThreshold: string;
    autoApprovalThreshold: string;
}

interface FormValues {
    deposit: Record<string, DepositData>;
    withdrawal: Record<string, WithdrawalData>;
}

const PaymentConfigTab: React.FC = () => {
    const dispatch = useDispatch();
    const { config, loading, error, activeTab, updating } = useSelector(
        (state: RootState) => state.paymentConfig,
    );
    const [localFormValues, setLocalFormValues] = useState<FormValues>({
        deposit: {},
        withdrawal: {},
    });

    const loadPaymentConfig = useCallback(async () => {
        try {
            dispatch(setLoading(true));
            dispatch(setError(null));

            const data = await fetchPaymentConfig();

            dispatch(
                setConfig({
                    config: data.payment_config,
                    tenantId: data.tenant_id,
                    tenantName: data.tenant_name,
                    lastUpdated: data.last_updated,
                    updatedBy: data.updated_by,
                }),
            );
        } catch (error) {
            const errorMessage =
                error instanceof Error ? error.message : 'Failed to load payment configuration';
            dispatch(setError(errorMessage));
            toast.error(errorMessage);
        } finally {
            dispatch(setLoading(false));
        }
    }, [dispatch]);

    const convertToFormikValues = useCallback((): FormValues => {
        if (!config) return { deposit: {}, withdrawal: {} };

        const values: FormValues = {
            deposit: {},
            withdrawal: {},
        };

        supportedCurrencies.forEach((currency) => {
            values.deposit[currency] = {
                currency,
                minAmount: config.deposit.min_amount[currency]?.toString() || '0',
                maxAmount: config.deposit.max_amount[currency]?.toString() || '0',
                dailyLimit: config.deposit.daily_limit[currency]?.toString() || '0',
                autoApprovalThreshold:
                    config.deposit.auto_approval.threshold[currency]?.toString() || '0',
            };

            values.withdrawal[currency] = {
                currency,
                minAmount: config.withdrawal.min_amount[currency]?.toString() || '0',
                maxAmount: config.withdrawal.max_amount[currency]?.toString() || '0',
                dailyLimit: config.withdrawal.daily_limit[currency]?.toString() || '0',
                requireKyc: (config.withdrawal.require_kyc_above[currency] || 0) > 0,
                kycThreshold: config.withdrawal.require_kyc_above[currency]?.toString() || '0',
                autoApprovalThreshold:
                    config.withdrawal.auto_approval.threshold[currency]?.toString() || '0',
            };
        });

        return values;
    }, [config]);

    const handleAutoApprovalToggle = useCallback(
        async (enabled: boolean) => {
            if (!config) return;

            try {
                dispatch(setUpdating(true));
                dispatch(setError(null));

                const existingThresholds =
                    activeTab === 'deposit'
                        ? config.deposit.auto_approval.threshold
                        : config.withdrawal.auto_approval.threshold;

                const updateRequest = {
                    [activeTab]: {
                        auto_approval: {
                            enabled,
                            threshold: existingThresholds,
                        },
                    },
                };

                await updatePaymentConfig(updateRequest);

                if (activeTab === 'deposit') {
                    dispatch(updateDepositAutoApproval(enabled));
                } else {
                    dispatch(updateWithdrawalAutoApproval(enabled));
                }

                toast.success(
                    `${activeTab === 'deposit' ? 'Deposit' : 'Withdrawal'} auto-approval ${
                        enabled ? 'enabled' : 'disabled'
                    }`,
                );
            } catch (error) {
                const errorMessage =
                    error instanceof Error
                        ? error.message
                        : 'Failed to update auto-approval setting';
                dispatch(setError(errorMessage));
                toast.error(errorMessage);
            } finally {
                dispatch(setUpdating(false));
            }
        },
        [config, dispatch, activeTab],
    );

    useEffect(() => {
        loadPaymentConfig();
    }, [loadPaymentConfig]);

    useEffect(() => {
        if (config) {
            setLocalFormValues(convertToFormikValues());
        }
    }, [config, convertToFormikValues]);

    useEffect(() => {
        if (config) {
            setLocalFormValues(convertToFormikValues());
        }
    }, [
        config,
        config?.deposit?.auto_approval?.enabled,
        config?.withdrawal?.auto_approval?.enabled,
        convertToFormikValues,
    ]);

    const subTabs = [
        { key: 'deposit', label: 'Deposit' },
        { key: 'withdrawal', label: 'Withdrawal' },
    ];

    const handleSubmit = async () => {};

    const getDepositData = useCallback((formValues: FormValues): DepositData[] => {
        return supportedCurrencies.map((currency) => ({
            currency,
            minAmount: formValues.deposit[currency]?.minAmount || '0',
            maxAmount: formValues.deposit[currency]?.maxAmount || '0',
            dailyLimit: formValues.deposit[currency]?.dailyLimit || '0',
            autoApprovalThreshold: formValues.deposit[currency]?.autoApprovalThreshold || '0',
        }));
    }, []);

    const getWithdrawalData = useCallback((formValues: FormValues): WithdrawalData[] => {
        return supportedCurrencies.map((currency) => ({
            currency,
            minAmount: formValues.withdrawal[currency]?.minAmount || '0',
            maxAmount: formValues.withdrawal[currency]?.maxAmount || '0',
            dailyLimit: formValues.withdrawal[currency]?.dailyLimit || '0',
            requireKyc: formValues.withdrawal[currency]?.requireKyc || false,
            kycThreshold: formValues.withdrawal[currency]?.kycThreshold || '0',
            autoApprovalThreshold: formValues.withdrawal[currency]?.autoApprovalThreshold || '0',
        }));
    }, []);

    const handleTabChange = useCallback(
        (tabKey: 'deposit' | 'withdrawal') => {
            dispatch(setActiveTab(tabKey));
        },
        [dispatch],
    );

    const isAutoApprovalEnabled =
        activeTab === 'deposit'
            ? config?.deposit?.auto_approval?.enabled || false
            : config?.withdrawal?.auto_approval?.enabled || false;

    if (loading) {
        return (
            <div className="space-y-6">
                <div className="animate-pulse">
                    <div className="mb-4 h-8 w-1/4 rounded bg-gray-200"></div>
                    <div className="h-96 rounded bg-gray-200"></div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="py-8 text-center">
                <p className="mb-2 text-red-500">{error}</p>
                <Button onClick={loadPaymentConfig} className="mt-2">
                    Retry
                </Button>
            </div>
        );
    }

    if (!config) {
        return (
            <div className="py-8 text-center">
                <p className="text-gray-500">No payment configuration available</p>
                <Button onClick={loadPaymentConfig} className="mt-2">
                    Load Configuration
                </Button>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between">
                <div className="flex-1 border-b border-gray-200">
                    <div className="flex space-x-8">
                        {subTabs.map((tab) => (
                            <button
                                key={tab.key}
                                onClick={() => handleTabChange(tab.key as 'deposit' | 'withdrawal')}
                                className={`border-b-2 px-1 py-2 text-sm font-medium transition-colors ${
                                    activeTab === tab.key
                                        ? 'border-blue-500 text-blue-600'
                                        : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>
                <div className="flex items-center space-x-3">
                    <label className="relative inline-flex cursor-pointer items-center">
                        <input
                            type="checkbox"
                            className="peer sr-only"
                            checked={isAutoApprovalEnabled}
                            disabled={updating}
                            onChange={(e) => handleAutoApprovalToggle(e.target.checked)}
                        />
                        <div className="peer h-6 w-11 rounded-full bg-gray-200 peer-checked:bg-green-600 peer-focus:ring-4 peer-focus:ring-blue-300 peer-focus:outline-none peer-disabled:opacity-50 after:absolute after:top-[2px] after:left-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:after:translate-x-full peer-checked:after:border-white"></div>
                    </label>
                    <span className="text-sm font-medium text-gray-700">Auto Approval</span>
                </div>
            </div>

            <Formik initialValues={localFormValues} onSubmit={handleSubmit} enableReinitialize>
                {({ values }) => (
                    <Form>
                        {activeTab === 'deposit' && <DepositTable data={getDepositData(values)} />}

                        {activeTab === 'withdrawal' && (
                            <WithdrawalTable data={getWithdrawalData(values)} />
                        )}
                    </Form>
                )}
            </Formik>
        </div>
    );
};

export default PaymentConfigTab;
