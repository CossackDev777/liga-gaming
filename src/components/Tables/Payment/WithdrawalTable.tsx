'use client';

import React, { useCallback } from 'react';
import { useFormikContext } from 'formik';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { RootState } from '@/lib/store';
import {
    setUpdating,
    setError,
    updateWithdrawalField,
    updateKycRequirement,
    updateWithdrawalThreshold,
} from '@/lib/store/slices/tableSlices/Payment/paymentConfigSlice';
import { updatePaymentConfig } from '@/data/api/Payment/paymentConfigTable';
import { PaymentConfigUpdateRequest } from '@/types/paymentTypes';

interface WithdrawalData {
    currency: string;
    minAmount: string;
    maxAmount: string;
    dailyLimit: string;
    requireKyc: boolean;
    kycThreshold: string;
    autoApprovalThreshold: string;
}

interface WithdrawalTableProps {
    data: WithdrawalData[];
}

interface FormValues {
    withdrawal: Record<string, WithdrawalData>;
}

const EditableCell: React.FC<{
    rowData: WithdrawalData;
    field: keyof WithdrawalData;
    updating: boolean;
    setFieldValue: (field: string, value: string) => void;
    handleFieldUpdate: (currency: string, field: keyof WithdrawalData, value: string) => void;
    additionalDisabled?: boolean;
}> = ({
    rowData,
    field,
    updating,
    setFieldValue,
    handleFieldUpdate,
    additionalDisabled = false,
}) => {
    const [initialValue, setInitialValue] = React.useState(rowData[field] as string);
    const [hasCalledAPI, setHasCalledAPI] = React.useState(false);

    return (
        <div className="w-full">
            <input
                type="number"
                placeholder="0"
                value={rowData[field] as string}
                className="w-full rounded border border-[#e0e0e0] bg-[#fafafa] px-3 py-2 text-[#212121] focus:border-transparent focus:ring-2 focus:ring-[#2463eb] focus:outline-none"
                disabled={updating || additionalDisabled}
                onFocus={(e) => {
                    setInitialValue(e.target.value);
                    setHasCalledAPI(false);
                }}
                onChange={(e) => {
                    setFieldValue(`withdrawal.${rowData.currency}.${field}`, e.target.value);
                }}
                onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                        handleFieldUpdate(rowData.currency, field, e.currentTarget.value);
                        setHasCalledAPI(true);
                    }
                }}
                onBlur={(e) => {
                    if (e.target.value !== initialValue && !hasCalledAPI) {
                        handleFieldUpdate(rowData.currency, field, e.target.value);
                    }
                }}
            />
        </div>
    );
};

const WithdrawalTable: React.FC<WithdrawalTableProps> = ({ data }) => {
    const dispatch = useDispatch();
    const { values, setFieldValue } = useFormikContext<FormValues>();
    const { config, updating } = useSelector((state: RootState) => state.paymentConfig);

    const isAutoApprovalEnabled = config?.withdrawal?.auto_approval?.enabled || false;

    const handleFieldUpdate = useCallback(
        async (currency: string, field: keyof WithdrawalData, value: string | boolean) => {
            if (!config) return;

            try {
                dispatch(setUpdating(true));
                dispatch(setError(null));

                const updateRequest: PaymentConfigUpdateRequest = {};
                const currentWithdrawalData = values.withdrawal || {};

                if (field === 'autoApprovalThreshold') {
                    const newValue = parseFloat(value as string);
                    if (newValue > 0) {
                        const currentThresholdValues: Record<string, number> = {};

                        Object.keys(currentWithdrawalData).forEach((curr) => {
                            if (
                                curr !== currency &&
                                currentWithdrawalData[curr]?.autoApprovalThreshold
                            ) {
                                const existingValue = parseFloat(
                                    currentWithdrawalData[curr].autoApprovalThreshold,
                                );
                                if (existingValue > 0) {
                                    currentThresholdValues[curr] = existingValue;
                                }
                            }
                        });

                        currentThresholdValues[currency] = newValue;
                        updateRequest.withdrawal = {
                            auto_approval: {
                                threshold: currentThresholdValues,
                            },
                        } as PaymentConfigUpdateRequest['withdrawal'];

                        await updatePaymentConfig(updateRequest);

                        dispatch(
                            updateWithdrawalThreshold({
                                currency,
                                value: newValue,
                            }),
                        );

                        toast.success(`Auto approval threshold updated for ${currency}`);
                    } else {
                        toast.error('Amount must be positive');
                        return;
                    }
                } else if (field === 'requireKyc') {
                    const currentKycValues: Record<string, number> = {};

                    Object.keys(currentWithdrawalData).forEach((curr) => {
                        if (curr !== currency && currentWithdrawalData[curr]?.kycThreshold) {
                            const existingValue = parseFloat(
                                currentWithdrawalData[curr].kycThreshold,
                            );
                            if (existingValue > 0) {
                                currentKycValues[curr] = existingValue;
                            }
                        }
                    });

                    if (value) {
                        const existingThreshold =
                            parseFloat(currentWithdrawalData[currency]?.kycThreshold) || 1;
                        currentKycValues[currency] = existingThreshold;
                    }

                    updateRequest.withdrawal = {
                        require_kyc_above: currentKycValues,
                    } as PaymentConfigUpdateRequest['withdrawal'];

                    await updatePaymentConfig(updateRequest);

                    dispatch(
                        updateKycRequirement({
                            currency,
                            enabled: value as boolean,
                            threshold: value
                                ? parseFloat(currentWithdrawalData[currency]?.kycThreshold) || 1
                                : 0,
                        }),
                    );

                    toast.success(
                        `KYC requirement ${value ? 'enabled' : 'disabled'} for ${currency}`,
                    );
                } else {
                    const fieldMapping: Record<string, string> = {
                        minAmount: 'min_amount',
                        maxAmount: 'max_amount',
                        dailyLimit: 'daily_limit',
                        kycThreshold: 'require_kyc_above',
                    };

                    const apiField = fieldMapping[field];
                    const currentFieldValues: Record<string, number> = {};

                    Object.keys(currentWithdrawalData).forEach((curr) => {
                        if (curr !== currency && currentWithdrawalData[curr]?.[field]) {
                            const existingValue = parseFloat(
                                currentWithdrawalData[curr][field] as string,
                            );
                            if (existingValue > 0) {
                                currentFieldValues[curr] = existingValue;
                            }
                        }
                    });

                    const newValue = parseFloat(value as string);
                    if (newValue > 0) {
                        currentFieldValues[currency] = newValue;
                        updateRequest.withdrawal = {
                            [apiField]: currentFieldValues,
                        } as PaymentConfigUpdateRequest['withdrawal'];

                        await updatePaymentConfig(updateRequest);

                        if (apiField === 'require_kyc_above') {
                            dispatch(
                                updateKycRequirement({
                                    currency,
                                    enabled: newValue > 0,
                                    threshold: newValue,
                                }),
                            );
                        } else {
                            dispatch(
                                updateWithdrawalField({
                                    currency,
                                    field: apiField as
                                        | 'min_amount'
                                        | 'max_amount'
                                        | 'daily_limit'
                                        | 'require_kyc_above',
                                    value: newValue,
                                }),
                            );
                        }

                        toast.success(`${field} updated for ${currency}`);
                    } else {
                        toast.error('Amount must be positive');
                        return;
                    }
                }
            } catch (error) {
                const errorMessage =
                    error instanceof Error ? error.message : 'Failed to update configuration';
                dispatch(setError(errorMessage));
                toast.error(errorMessage);
            } finally {
                dispatch(setUpdating(false));
            }
        },
        [config, dispatch, values.withdrawal],
    );

    const renderCurrencyCell = useCallback((rowData: WithdrawalData) => {
        return <span>{rowData.currency}</span>;
    }, []);

    const renderEditableCell = useCallback(
        (rowData: WithdrawalData, field: keyof WithdrawalData, additionalDisabled = false) => (
            <EditableCell
                rowData={rowData}
                field={field}
                updating={updating}
                setFieldValue={setFieldValue}
                handleFieldUpdate={handleFieldUpdate}
                additionalDisabled={additionalDisabled}
            />
        ),
        [updating, setFieldValue, handleFieldUpdate],
    );

    const renderToggleCell = useCallback(
        (rowData: WithdrawalData, field: keyof WithdrawalData) => {
            return (
                <div className="flex items-center">
                    <label className="relative inline-flex cursor-pointer items-center">
                        <input
                            type="checkbox"
                            className="peer sr-only"
                            checked={rowData[field] as boolean}
                            disabled={updating}
                            onChange={(e) => {
                                const newValue = e.target.checked;
                                handleFieldUpdate(rowData.currency, field, newValue);
                            }}
                        />
                        <div className="peer h-6 w-11 rounded-full bg-gray-200 peer-checked:bg-green-600 peer-focus:ring-4 peer-focus:ring-blue-300 peer-focus:outline-none peer-disabled:opacity-50 after:absolute after:top-[2px] after:left-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:after:translate-x-full peer-checked:after:border-white"></div>
                    </label>
                </div>
            );
        },
        [updating, handleFieldUpdate],
    );

    const minAmountBodyTemplate = useCallback(
        (rowData: WithdrawalData) => renderEditableCell(rowData, 'minAmount'),
        [renderEditableCell],
    );

    const maxAmountBodyTemplate = useCallback(
        (rowData: WithdrawalData) => renderEditableCell(rowData, 'maxAmount'),
        [renderEditableCell],
    );

    const dailyLimitBodyTemplate = useCallback(
        (rowData: WithdrawalData) => renderEditableCell(rowData, 'dailyLimit'),
        [renderEditableCell],
    );

    const requireKycBodyTemplate = useCallback(
        (rowData: WithdrawalData) => renderToggleCell(rowData, 'requireKyc'),
        [renderToggleCell],
    );

    const kycThresholdBodyTemplate = useCallback(
        (rowData: WithdrawalData) => renderEditableCell(rowData, 'kycThreshold'),
        [renderEditableCell],
    );

    const autoApprovalThresholdBodyTemplate = useCallback(
        (rowData: WithdrawalData) =>
            renderEditableCell(rowData, 'autoApprovalThreshold', !isAutoApprovalEnabled),
        [renderEditableCell, isAutoApprovalEnabled],
    );

    return (
        <div
            className="mb-[20px] rounded-[15px] bg-white text-left whitespace-nowrap"
            key={isAutoApprovalEnabled ? 'enabled' : 'disabled'}
        >
            <DataTable
                value={data}
                dataKey="currency"
                tableStyle={{ minWidth: '100rem' }}
                rowClassName={() => 'h-14 border-b'}
                className="custom-td-padding custom-pagination overflow-hidden rounded-[15px]"
            >
                <Column
                    header="Currency"
                    headerClassName="py-[15px]"
                    bodyClassName="py-[15px]"
                    body={renderCurrencyCell}
                />
                <Column
                    header="Min Amount"
                    headerClassName="py-[15px]"
                    bodyClassName="py-[15px]"
                    body={minAmountBodyTemplate}
                />
                <Column
                    header="Max Amount"
                    headerClassName="py-[15px]"
                    bodyClassName="py-[15px]"
                    body={maxAmountBodyTemplate}
                />
                <Column
                    header="Daily Limit"
                    headerClassName="py-[15px]"
                    bodyClassName="py-[15px]"
                    body={dailyLimitBodyTemplate}
                />
                <Column
                    header="Require KYC"
                    headerClassName="py-[15px]"
                    bodyClassName="py-[15px]"
                    body={requireKycBodyTemplate}
                />
                <Column
                    header="KYC Threshold"
                    headerClassName="py-[15px]"
                    bodyClassName="py-[15px]"
                    body={kycThresholdBodyTemplate}
                />
                <Column
                    header="Auto Approval Threshold"
                    headerClassName="py-[15px]"
                    bodyClassName="py-[15px]"
                    body={autoApprovalThresholdBodyTemplate}
                />
            </DataTable>
        </div>
    );
};

export default WithdrawalTable;
