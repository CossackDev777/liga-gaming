'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
    ArrowLeft,
    BanknoteArrowDown,
    BanknoteArrowUp,
    Wallet,
    CircleDollarSign,
    RefreshCcw,
} from 'lucide-react';
import { toast } from 'react-toastify';
import { BankAccount, BankBookEntry, BankBookFilters } from '@/types/paymentTypes';
import { fetchBankBookEntries, reconcileBankBookEntries } from '@/data/api/Payment/bankBookTable';
import BankBookEntriesTable from '@/components/Tables/Payment/BankBookEntriesTable';
import ConfirmDialog from '@/components/Dialog/ConfirmDialog';

interface BankBookRecordDetailsPageProps {
    account: BankAccount;
    onBack: () => void;
    tenantId: string;
}

interface SummaryStats {
    totalDeposit: number;
    totalWithdrawal: number;
    totalDebit: number;
    totalCredit: number;
    netChanges: number;
}

export default function BankBookRecordDetailsPage({
    account,
    onBack,
    tenantId,
}: BankBookRecordDetailsPageProps) {
    const [entries, setEntries] = useState<BankBookEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalCount, setTotalCount] = useState(0);
    const [pageSize, setPageSize] = useState(10);
    const [summaryStats, setSummaryStats] = useState<SummaryStats>({
        totalDeposit: 0,
        totalWithdrawal: 0,
        totalDebit: 0,
        totalCredit: 0,
        netChanges: 0,
    });

    const [isReconcileMode, setIsReconcileMode] = useState(false);
    const [selectedEntries, setSelectedEntries] = useState<string[]>([]);
    const [showSaveDialog, setShowSaveDialog] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    const loadEntries = useCallback(
        async (page = currentPage, currentPageSize = pageSize) => {
            if (!tenantId || !account) {
                setError('No tenant ID or account available');
                return;
            }

            setLoading(true);
            setError(null);

            try {
                const now = Math.floor(Date.now() / 1000);
                const thirtyDaysAgo = now - 30 * 24 * 60 * 60;

                const filters: BankBookFilters = {
                    startDate: thirtyDaysAgo,
                    endDate: now,
                    accountId: account.account_id,
                    accountType: account.account_type,
                    page,
                    pageSize: currentPageSize,
                    sortBy: 'created_at',
                    sortOrder: 'desc',
                };

                const data = await fetchBankBookEntries(filters);

                if (!data || !data.transactions) {
                    throw new Error('Invalid response format');
                }

                setEntries(data.transactions);
                setTotalCount(data.total_count);

                const stats = data.transactions.reduce(
                    (acc, entry) => {
                        if (entry.debit) {
                            acc.totalDebit += entry.debit;
                            if (['WITHDRAWAL', 'FEE'].includes(entry.transaction_type)) {
                                acc.totalWithdrawal += entry.debit;
                            }
                        }
                        if (entry.credit) {
                            acc.totalCredit += entry.credit;
                            if (['DEPOSIT', 'REFUND', 'BONUS'].includes(entry.transaction_type)) {
                                acc.totalDeposit += entry.credit;
                            }
                        }
                        return acc;
                    },
                    {
                        totalDeposit: 0,
                        totalWithdrawal: 0,
                        totalDebit: 0,
                        totalCredit: 0,
                        netChanges: 0,
                    },
                );

                stats.netChanges = stats.totalCredit - stats.totalDebit;
                setSummaryStats(stats);
            } catch (err) {
                console.error('Failed to fetch bank book entries:', err);
                setError(err instanceof Error ? err.message : 'Failed to fetch bank book entries');
                setEntries([]);
                setTotalCount(0);
            } finally {
                setLoading(false);
            }
        },
        [tenantId, account, currentPage, pageSize],
    );

    useEffect(() => {
        loadEntries();
    }, [loadEntries]);

    const handlePageChange = (newPage: number, newRowsPerPage: number) => {
        if (newRowsPerPage !== pageSize) {
            setPageSize(newRowsPerPage);
            setCurrentPage(1);
        } else {
            setCurrentPage(newPage);
        }
    };

    const handleReconcileClick = () => {
        setIsReconcileMode(true);
        setSelectedEntries([]);
    };

    const handleDiscardClick = () => {
        setIsReconcileMode(false);
        setSelectedEntries([]);
    };

    const handleSaveClick = () => {
        if (selectedEntries.length === 0) {
            toast.error('Please select at least one entry to reconcile');
            return;
        }
        setShowSaveDialog(true);
    };

    const handleEntrySelect = (entryId: string, selected: boolean) => {
        if (selected) {
            setSelectedEntries([...selectedEntries, entryId]);
        } else {
            setSelectedEntries(selectedEntries.filter((id) => id !== entryId));
        }
    };

    const handleSelectAll = (selected: boolean) => {
        if (selected) {
            const unreconciled = entries.filter((entry) => !entry.reconciled);
            setSelectedEntries(unreconciled.map((entry) => entry.transaction_id));
        } else {
            setSelectedEntries([]);
        }
    };

    const handleConfirmSave = async () => {
        setShowSaveDialog(false);
        setIsSaving(true);

        try {
            await reconcileBankBookEntries({
                transaction_ids: selectedEntries,
                reconciliation_notes: `Reconciled ${selectedEntries.length} entries for ${account.account_name}`,
            });

            toast.success(`${selectedEntries.length} entries reconciled successfully`);

            setEntries(
                entries.map((entry) =>
                    selectedEntries.includes(entry.transaction_id)
                        ? { ...entry, reconciled: true }
                        : entry,
                ),
            );

            setIsReconcileMode(false);
            setSelectedEntries([]);
        } catch (error) {
            console.error('Error reconciling entries:', error);
            toast.error(error instanceof Error ? error.message : 'Failed to reconcile entries');
        } finally {
            setIsSaving(false);
        }
    };

    const formatCurrency = (amount: number, currency: string) => {
        const formatted = Math.abs(amount).toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        });

        const currencySymbols: Record<string, string> = {
            USD: '$',
            EUR: '€',
            GBP: '£',
            THB: '฿',
            MYR: 'RM',
            SGD: 'S$',
        };

        const symbol = currencySymbols[currency] || '$';
        return `${symbol} ${formatted}`;
    };

    if (error && !loading) {
        return (
            <div className="flex h-screen flex-col bg-gray-50 px-8 py-2">
                <div className="mt-4 mb-6 flex items-center">
                    <button
                        type="button"
                        onClick={onBack}
                        className="flex items-center text-gray-600 transition-colors hover:text-gray-800"
                    >
                        <ArrowLeft className="mr-2 h-5 w-5" />
                        Back to Bank Book Records
                    </button>
                </div>

                <div className="rounded-md border border-red-200 bg-red-50 p-4">
                    <h3 className="font-medium text-red-800">Error Loading Bank Book Entries</h3>
                    <p className="mt-1 text-red-600">{error}</p>
                    <button
                        onClick={() => loadEntries(1, pageSize)}
                        className="mt-2 rounded bg-red-600 px-4 py-2 text-white hover:bg-red-700"
                    >
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="flex h-screen flex-col bg-gray-50 px-8 py-2">
            <div className="mt-4 mb-6 flex items-center text-xs">
                <button
                    type="button"
                    onClick={onBack}
                    className="flex items-center text-gray-600 transition-colors hover:text-gray-800"
                >
                    <ArrowLeft className="mr-2 h-5 w-5" />
                    Back to Bank Book Records
                </button>
            </div>

            <div className="flex flex-1 flex-col space-y-6 rounded-2xl border border-gray-100 bg-white p-6">
                <div className="space-y-4">
                    <div className="flex items-center space-x-4">
                        {account.logo_url ? (
                            <img
                                src={account.logo_url}
                                alt={`${account.account_name} logo`}
                                className="h-12 w-12 rounded object-contain"
                            />
                        ) : (
                            <div className="flex h-12 w-12 items-center justify-center rounded bg-gray-200 text-lg font-medium text-gray-600">
                                {account.account_type === 'bank' ? 'B' : 'G'}
                            </div>
                        )}
                        <h1 className="text-[20px] font-semibold text-[#222222]">
                            {account.account_name}
                        </h1>
                    </div>
                    <p className="text-sm text-gray-500">
                        Currency: {account.currency} | Opening Balance:{' '}
                        {formatCurrency(
                            account.current_balance - summaryStats.netChanges,
                            account.currency,
                        )}{' '}
                        | Closing Balance:{' '}
                        {formatCurrency(account.current_balance, account.currency)}
                    </p>
                </div>

                <div className="grid grid-cols-3 gap-6">
                    <div className="h-[98px] rounded-[15px] border border-[#E0E0E0] bg-white p-6">
                        <div className="flex items-center space-x-4">
                            <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-orange-500">
                                <BanknoteArrowDown className="h-6 w-6 text-black" />
                            </div>
                            <div>
                                <p className="text-[14px] font-[500] text-[#757575] capitalize">
                                    Total Deposit
                                </p>
                                <p className="text-[22px] font-[700] text-[#2463EB]">
                                    {formatCurrency(summaryStats.totalDeposit, account.currency)}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="h-[98px] rounded-[15px] border border-[#E0E0E0] bg-white p-6">
                        <div className="flex items-center space-x-4">
                            <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-orange-500">
                                <BanknoteArrowUp className="h-6 w-6 text-black" />
                            </div>
                            <div>
                                <p className="text-[14px] font-[500] text-[#757575] capitalize">
                                    Total Withdrawal
                                </p>
                                <p className="text-[22px] font-[700] text-[#2463EB]">
                                    {formatCurrency(summaryStats.totalWithdrawal, account.currency)}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="h-[98px] rounded-[15px] border border-[#E0E0E0] bg-white p-6">
                        <div className="flex items-center space-x-4">
                            <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-orange-500">
                                <Wallet className="h-6 w-6 text-black" />
                            </div>
                            <div>
                                <p className="text-[14px] font-[500] text-[#757575] capitalize">
                                    Total Debit
                                </p>
                                <p className="text-[22px] font-[700] text-[#2463EB]">
                                    {formatCurrency(summaryStats.totalDebit, account.currency)}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="h-[98px] rounded-[15px] border border-[#E0E0E0] bg-white p-6">
                        <div className="flex items-center space-x-4">
                            <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-orange-500">
                                <CircleDollarSign className="h-6 w-6 text-black" />
                            </div>
                            <div>
                                <p className="text-[14px] font-[500] text-[#757575] capitalize">
                                    Total Credit
                                </p>
                                <p className="text-[22px] font-[700] text-[#2463EB]">
                                    {formatCurrency(summaryStats.totalCredit, account.currency)}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="h-[98px] rounded-[15px] border border-[#E0E0E0] bg-white p-6">
                        <div className="flex items-center space-x-4">
                            <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-orange-500">
                                <RefreshCcw className="h-6 w-6 text-black" />
                            </div>
                            <div>
                                <p className="text-[14px] font-[500] text-[#757575] capitalize">
                                    Net Changes
                                </p>
                                <p className="text-[22px] font-[700] text-[#2463EB]">
                                    {summaryStats.netChanges >= 0 ? '+' : ''}
                                    {formatCurrency(summaryStats.netChanges, account.currency)}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex justify-end">
                    {!isReconcileMode ? (
                        <button
                            onClick={handleReconcileClick}
                            className="rounded-md bg-[#2463eb] px-6 py-3 text-white transition-colors hover:bg-[#1d4ed8]"
                        >
                            Reconcile
                        </button>
                    ) : (
                        <div className="flex space-x-3">
                            <button
                                onClick={handleDiscardClick}
                                className="rounded-md border border-gray-300 px-4 py-2 text-gray-600 transition-colors hover:bg-gray-50"
                                disabled={isSaving}
                            >
                                Discard
                            </button>
                            <button
                                onClick={handleSaveClick}
                                disabled={selectedEntries.length === 0 || isSaving}
                                className="rounded-md bg-[#2463eb] px-4 py-2 text-white transition-colors hover:bg-[#1d4ed8] disabled:opacity-50"
                            >
                                {isSaving ? 'Saving...' : 'Save'}
                            </button>
                        </div>
                    )}
                </div>

                <div className="flex-1">
                    <BankBookEntriesTable
                        tenantId={tenantId}
                        entries={entries}
                        loading={loading}
                        currentPage={currentPage}
                        totalCount={totalCount}
                        rowsPerPage={pageSize}
                        isReconcileMode={isReconcileMode}
                        selectedEntries={selectedEntries}
                        onPageChange={handlePageChange}
                        onEntrySelect={handleEntrySelect}
                        onSelectAll={handleSelectAll}
                    />
                </div>
            </div>

            <ConfirmDialog
                open={showSaveDialog}
                onConfirm={handleConfirmSave}
                onCancel={() => setShowSaveDialog(false)}
                message={`Are you sure you want to reconcile ${selectedEntries.length} selected entries? This action will mark them as reconciled and cannot be undone.`}
            />
        </div>
    );
}
