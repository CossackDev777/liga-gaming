'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';

interface QuickDepositData {
    currency: string;
    amounts: number[];
}

interface QuickDepositTableProps {
    data: QuickDepositData[];
    updating: boolean;
    onUpdate: (changes: Array<{ currency: string; amounts: number[] }>) => Promise<void>;
}

const AmountTag: React.FC<{
    amount: number;
    onRemove: () => void;
    disabled: boolean;
}> = ({ amount, onRemove, disabled }) => (
    <div className="inline-flex items-center gap-1 rounded bg-gray-100 px-2 py-1 text-sm">
        <span>{amount.toLocaleString()}</span>
        <button
            type="button"
            onClick={onRemove}
            disabled={disabled}
            className="ml-1 text-gray-500 hover:text-gray-700 disabled:opacity-50"
            aria-label={`Remove amount ${amount}`}
        >
            ×
        </button>
    </div>
);

const QuickAmountsCell: React.FC<{
    rowData: QuickDepositData;
    amounts: number[];
    onAmountsChange: (currency: string, amounts: number[]) => void;
    disabled: boolean;
}> = ({ rowData, amounts, onAmountsChange, disabled }) => {
    const [inputValue, setInputValue] = useState('');

    const handleAddAmount = useCallback(() => {
        const newAmount = parseFloat(inputValue);
        if (isNaN(newAmount) || newAmount <= 0) {
            toast.error('Please enter a valid positive amount');
            return;
        }

        if (amounts.includes(newAmount)) {
            toast.error('Amount already exists');
            return;
        }

        if (amounts.length >= 6) {
            toast.error('Maximum 6 amounts allowed');
            return;
        }

        const newAmounts = [...amounts, newAmount].sort((a, b) => a - b);
        onAmountsChange(rowData.currency, newAmounts);
        setInputValue('');
    }, [inputValue, amounts, rowData.currency, onAmountsChange]);

    const handleRemoveAmount = useCallback(
        (amountToRemove: number) => {
            const newAmounts = amounts.filter((amount) => amount !== amountToRemove);
            onAmountsChange(rowData.currency, newAmounts);
        },
        [amounts, rowData.currency, onAmountsChange],
    );

    const handleKeyPress = useCallback(
        (e: React.KeyboardEvent) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                handleAddAmount();
            }
        },
        [handleAddAmount],
    );

    return (
        <div className="w-full">
            <div className="flex min-h-[32px] w-full flex-wrap gap-2 rounded border border-[#e0e0e0] bg-[#fafafa] p-2">
                {amounts.map((amount) => (
                    <AmountTag
                        key={amount}
                        amount={amount}
                        onRemove={() => handleRemoveAmount(amount)}
                        disabled={disabled}
                    />
                ))}
                <input
                    type="number"
                    placeholder="Add amount..."
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyPress={handleKeyPress}
                    disabled={disabled}
                    className="min-w-[120px] flex-1 border-none bg-transparent text-sm outline-none"
                />
            </div>
        </div>
    );
};

const QuickDepositTable: React.FC<QuickDepositTableProps> = ({ data, updating, onUpdate }) => {
    const [currentData, setCurrentData] = useState<QuickDepositData[]>(data);
    const [hasChanges, setHasChanges] = useState(false);

    useEffect(() => {
        setCurrentData(data);
        setHasChanges(false);
    }, [data]);

    const handleAmountsChange = useCallback((currency: string, amounts: number[]) => {
        setCurrentData((prev) =>
            prev.map((item) => (item.currency === currency ? { ...item, amounts } : item)),
        );
        setHasChanges(true);
    }, []);

    const handleSave = useCallback(async () => {
        if (!hasChanges) return;

        const changes = currentData
            .filter((current) => {
                const original = data.find((d) => d.currency === current.currency);
                return JSON.stringify(current.amounts) !== JSON.stringify(original?.amounts);
            })
            .map((item) => ({
                currency: item.currency,
                amounts: item.amounts,
            }));

        if (changes.length === 0) {
            setHasChanges(false);
            return;
        }

        try {
            await onUpdate(changes);
            setHasChanges(false);
        } catch {
            toast.error('Failed to save changes');
        }
    }, [currentData, data, hasChanges, onUpdate]);

    const handleDiscard = useCallback(() => {
        setCurrentData(data);
        setHasChanges(false);
    }, [data]);

    const renderCurrencyCell = useCallback((rowData: QuickDepositData) => {
        return <span className="font-medium">{rowData.currency}</span>;
    }, []);

    const renderQuickAmountsCell = useCallback(
        (rowData: QuickDepositData) => {
            const currentRow = currentData.find((d) => d.currency === rowData.currency);
            return (
                <QuickAmountsCell
                    rowData={rowData}
                    amounts={currentRow?.amounts || []}
                    onAmountsChange={handleAmountsChange}
                    disabled={updating}
                />
            );
        },
        [currentData, handleAmountsChange, updating],
    );

    return (
        <div className="space-y-4">
            <div className="mb-[20px] rounded-[15px] bg-white text-left whitespace-nowrap">
                <DataTable
                    value={currentData}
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
                        header="Quick Amounts"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={renderQuickAmountsCell}
                    />
                </DataTable>
            </div>

            {hasChanges && (
                <div className="flex justify-end gap-2">
                    <button
                        type="button"
                        onClick={handleDiscard}
                        disabled={updating}
                        className="rounded bg-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-400 disabled:opacity-50"
                    >
                        Discard
                    </button>
                    <button
                        type="button"
                        onClick={handleSave}
                        disabled={updating}
                        className="rounded bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                        {updating ? 'Saving...' : 'Save'}
                    </button>
                </div>
            )}
        </div>
    );
};

export default QuickDepositTable;
