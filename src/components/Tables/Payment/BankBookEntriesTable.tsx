'use client';

import React from 'react';
import { Check, X } from 'lucide-react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Paginator } from 'primereact/paginator';
import ReconcileCheckbox from '@/components/Payment/bankBookManagement/components/ReconcileCheckbox';
import { BankBookEntry } from '@/types/paymentTypes';

interface BankBookEntriesTableProps {
    entries: BankBookEntry[];
    loading?: boolean;
    currentPage: number;
    totalCount: number;
    rowsPerPage: number;
    tenantId: string;
    isReconcileMode: boolean;
    selectedEntries?: string[];
    onPageChange: (newPage: number, rowsPerPage: number) => void;
    onEntrySelect?: (entryId: string, selected: boolean) => void;
    onSelectAll?: (selected: boolean) => void;
}

interface TransformedEntry {
    id: string;
    transactionDate: number;
    transactionId: string;
    reference: string;
    debitCredit: 'DEBIT' | 'CREDIT';
    amount: number;
    newBalance: number;
    reconciled: boolean;
    currency: string;
    originalEntry: BankBookEntry;
    isInvalid: boolean;
}

function transformEntryData(entry: BankBookEntry): TransformedEntry {
    if (!entry || !entry.transaction_id) {
        console.error('Invalid entry data:', entry);
        return {
            id: '',
            transactionDate: 0,
            transactionId: '',
            reference: '',
            debitCredit: 'CREDIT',
            amount: 0,
            newBalance: 0,
            reconciled: false,
            currency: '',
            originalEntry: entry || ({} as BankBookEntry),
            isInvalid: true,
        };
    }

    return {
        id: entry.transaction_id,
        transactionDate: entry.date ?? entry.created_at,
        transactionId: entry.transaction_id,
        reference: entry.reference || '',
        debitCredit: entry.debit ? 'DEBIT' : 'CREDIT',
        amount: entry.debit || entry.credit || 0,
        newBalance: entry.balance,
        reconciled: entry.reconciled,
        currency: entry.currency,
        originalEntry: entry,
        isInvalid: false,
    };
}

const textStyle = {
    color: '#212121',
    fontSize: '12px',
    fontWeight: 400,
    lineHeight: 'normal',
};

export default function BankBookEntriesTable({
    entries = [],
    loading = false,
    currentPage,
    totalCount,
    rowsPerPage,
    isReconcileMode,
    selectedEntries = [],
    onPageChange,
    onEntrySelect,
}: BankBookEntriesTableProps) {
    const first = (currentPage - 1) * rowsPerPage;

    const transformedEntries = entries
        .filter((entry) => entry && entry.transaction_id)
        .map((entry) => transformEntryData(entry))
        .filter((item) => !item.isInvalid);

    const renderTransactionDate = (row: TransformedEntry) => {
        const date = new Date(row.transactionDate * 1000);
        const formattedDate = date.toLocaleDateString('en-CA');

        return <span style={textStyle}>{formattedDate}</span>;
    };

    const renderTransactionId = (row: TransformedEntry) => {
        return <span style={textStyle}>{row.transactionId}</span>;
    };

    const renderReference = (row: TransformedEntry) => {
        return <span style={textStyle}>{row.reference}</span>;
    };

    const renderAmount = (row: TransformedEntry) => {
        const formatCurrency = (amount: number, currency: string) => {
            const formatted = amount.toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
            });
            const sign = row.debitCredit === 'DEBIT' ? '-' : '+';
            return `${sign}${currency} ${formatted}`;
        };

        return <span style={textStyle}>{formatCurrency(row.amount, row.currency)}</span>;
    };

    const renderReconciled = (row: TransformedEntry) => {
        if (isReconcileMode) {
            return (
                <ReconcileCheckbox
                    entryId={row.id}
                    isReconciled={row.reconciled}
                    isSelected={selectedEntries.includes(row.id)}
                    onToggle={onEntrySelect || (() => {})}
                />
            );
        }

        return (
            <div className="flex">
                {row.reconciled ? (
                    <Check className="h-5 w-5 text-green-600" />
                ) : (
                    <X className="h-5 w-5 text-red-600" />
                )}
            </div>
        );
    };

    if (loading) {
        return (
            <div className="p-8 text-center">
                <div className="mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
                <p className="mt-2 text-gray-600">Loading bank book entries...</p>
            </div>
        );
    }

    if (entries.length === 0) {
        return (
            <div className="p-8 text-center text-gray-500">
                <p>No bank book entries found.</p>
            </div>
        );
    }

    return (
        <div className="rounded-[15px] bg-white text-left whitespace-nowrap">
            <DataTable
                key={isReconcileMode ? 'reconcile-mode' : 'normal-mode'}
                value={transformedEntries}
                dataKey="id"
                tableStyle={{ minWidth: '100rem' }}
                rowClassName={() => 'h-14 border-b'}
                className="custom-td-padding custom-pagination overflow-hidden rounded-[15px]"
                footer={
                    <div className="float-right w-[100%] rounded-b-[15px] border border-t-0 border-gray-200">
                        <Paginator
                            className="float-right mr-3"
                            first={first}
                            rows={rowsPerPage}
                            totalRecords={totalCount}
                            rowsPerPageOptions={[5, 10, 25, 50]}
                            template="PrevPageLink PageLinks NextPageLink RowsPerPageDropdown"
                            onPageChange={(e) => {
                                const newPage = Math.floor((e.first ?? 0) / e.rows) + 1;
                                onPageChange(newPage, e.rows);
                            }}
                        />
                    </div>
                }
            >
                <Column
                    header="Transaction Date"
                    headerClassName="py-[15px]"
                    bodyClassName="py-[15px]"
                    body={renderTransactionDate}
                />

                <Column
                    header="Transaction ID"
                    headerClassName="py-[15px]"
                    bodyClassName="py-[15px]"
                    body={renderTransactionId}
                />

                <Column
                    header="Reference Debit/Credit"
                    headerClassName="py-[15px]"
                    bodyClassName="py-[15px]"
                    body={renderReference}
                />

                <Column
                    header="Debit/Credit Amount"
                    headerClassName="py-[15px]"
                    bodyClassName="py-[15px]"
                    body={renderAmount}
                />

                <Column
                    header="Reconciled"
                    headerClassName="py-[15px] text-center"
                    bodyClassName="py-[15px]"
                    body={renderReconciled}
                />
            </DataTable>
        </div>
    );
}
