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
    updateDepositField,
    updateDepositThreshold,
} from '@/lib/store/slices/tableSlices/Payment/paymentConfigSlice';
import { updatePaymentConfig } from '@/data/api/Payment/paymentConfigTable';
import { PaymentConfigUpdateRequest } from '@/types/paymentTypes';

interface DepositData {
    currency: string;
    minAmount: string;
    maxAmount: string;
    dailyLimit: string;
    autoApprovalThreshold: string;
}

interface DepositTableProps {
    data: DepositData[];
}

interface FormValues {
    deposit: Record<string, DepositData>;
}

const EditableCell: React.FC<{
    rowData: DepositData;
    field: keyof DepositData;
    updating: boolean;
    setFieldValue: (field: string, value: string) => void;
    handleFieldUpdate: (currency: string, field: keyof DepositData, value: string) => void;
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
                    setFieldValue(`deposit.${rowData.currency}.${field}`, e.target.value);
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

const DepositTable: React.FC<DepositTableProps> = ({ data }) => {
    const dispatch = useDispatch();
    const { values, setFieldValue } = useFormikContext<FormValues>();
    const { config, updating } = useSelector((state: RootState) => state.paymentConfig);

    const isAutoApprovalEnabled = config?.deposit?.auto_approval?.enabled || false;

    const handleFieldUpdate = useCallback(
        async (currency: string, field: keyof DepositData, value: string) => {
            if (!config) return;

            try {
                dispatch(setUpdating(true));
                dispatch(setError(null));

                const updateRequest: PaymentConfigUpdateRequest = {};
                const currentDepositData = values.deposit || {};
                const newValue = parseFloat(value);

                if (newValue <= 0) {
                    toast.error('Amount must be positive');
                    return;
                }

                if (field === 'autoApprovalThreshold') {
                    const currentThresholdValues: Record<string, number> = {};

                    Object.keys(currentDepositData).forEach((curr) => {
                        if (curr !== currency && currentDepositData[curr]?.autoApprovalThreshold) {
                            const existingValue = parseFloat(
                                currentDepositData[curr].autoApprovalThreshold,
                            );
                            if (existingValue > 0) {
                                currentThresholdValues[curr] = existingValue;
                            }
                        }
                    });

                    currentThresholdValues[currency] = newValue;
                    updateRequest.deposit = {
                        auto_approval: {
                            threshold: currentThresholdValues,
                        },
                    } as PaymentConfigUpdateRequest['deposit'];

                    await updatePaymentConfig(updateRequest);

                    dispatch(
                        updateDepositThreshold({
                            currency,
                            value: newValue,
                        }),
                    );

                    toast.success(`Auto approval threshold updated for ${currency}`);
                } else {
                    const fieldMapping: Record<string, string> = {
                        minAmount: 'min_amount',
                        maxAmount: 'max_amount',
                        dailyLimit: 'daily_limit',
                    };

                    const apiField = fieldMapping[field];
                    const currentFieldValues: Record<string, number> = {};

                    Object.keys(currentDepositData).forEach((curr) => {
                        if (curr !== currency && currentDepositData[curr]?.[field]) {
                            const existingValue = parseFloat(
                                currentDepositData[curr][field] as string,
                            );
                            if (existingValue > 0) {
                                currentFieldValues[curr] = existingValue;
                            }
                        }
                    });

                    currentFieldValues[currency] = newValue;
                    updateRequest.deposit = {
                        [apiField]: currentFieldValues,
                    } as PaymentConfigUpdateRequest['deposit'];

                    await updatePaymentConfig(updateRequest);

                    dispatch(
                        updateDepositField({
                            currency,
                            field: apiField as 'min_amount' | 'max_amount' | 'daily_limit',
                            value: newValue,
                        }),
                    );

                    toast.success(`${field} updated for ${currency}`);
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
        [config, dispatch, values.deposit],
    );

    const renderCurrencyCell = useCallback((rowData: DepositData) => {
        return <span>{rowData.currency}</span>;
    }, []);

    const renderEditableCell = useCallback(
        (rowData: DepositData, field: keyof DepositData, additionalDisabled = false) => (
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

    const minAmountBodyTemplate = useCallback(
        (rowData: DepositData) => renderEditableCell(rowData, 'minAmount'),
        [renderEditableCell],
    );

    const maxAmountBodyTemplate = useCallback(
        (rowData: DepositData) => renderEditableCell(rowData, 'maxAmount'),
        [renderEditableCell],
    );

    const dailyLimitBodyTemplate = useCallback(
        (rowData: DepositData) => renderEditableCell(rowData, 'dailyLimit'),
        [renderEditableCell],
    );

    const autoApprovalThresholdBodyTemplate = useCallback(
        (rowData: DepositData) =>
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
                    header="Auto Approval Threshold"
                    headerClassName="py-[15px]"
                    bodyClassName="py-[15px]"
                    body={autoApprovalThresholdBodyTemplate}
                />
            </DataTable>
        </div>
    );
};

export default DepositTable;
