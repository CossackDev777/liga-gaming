'use client';

import { useEffect, useCallback, useState } from 'react';
import { useSelector } from 'react-redux';
import { fetchBankBookSummary } from '@/data/api/Payment/bankBookTable';
import { RootState } from '@/lib/store';
import BankBookSummaryTable from '@/components/Tables/Payment/BankBookSummaryTable';
import {
    BankBookSummaryFilterState,
    defaultBankBookSummaryFilterState,
} from '@/components/Sheet/payment/bankBookManagementFilterPanel';

interface BankBookSummaryData {
    account_id: string;
    bank_name: string;
    currency: string;
    opening_balance: number;
    closing_balance: number;
    total_debit: number;
    total_credit: number;
    transaction_count: number;
    reconciliation: {
        reconciled: number;
        unreconciled: number;
        disputed: number;
    };
}

interface BankBookSummaryTabProps {
    searchTerm?: string;
    filters?: BankBookSummaryFilterState;
}

export default function BankBookSummaryTab({
    searchTerm = '',
    filters = defaultBankBookSummaryFilterState,
}: BankBookSummaryTabProps) {
    const { tenantId } = useSelector((state: RootState) => state.tenantConfiguration);

    const [allSummaryData, setAllSummaryData] = useState<BankBookSummaryData[]>([]);
    const [summaryData, setSummaryData] = useState<BankBookSummaryData[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalCount, setTotalCount] = useState(0);
    const [pageSize, setPageSize] = useState(10);

    const loadSummaryData = useCallback(async () => {
        if (!tenantId) {
            setError('No tenant ID available');
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const apiParams: {
                period: string;
                currency?: string;
                account_id?: string;
            } = {
                period: 'month',
                currency: filters.currency,
                account_id: filters.account_id,
            };

            const data = await fetchBankBookSummary(apiParams);

            if (!data || !data.accounts) {
                throw new Error('Invalid response format');
            }

            const transformedData: BankBookSummaryData[] = data.accounts.map((account) => ({
                account_id: account.account_id,
                bank_name: account.bank_name,
                currency: account.currency,
                opening_balance: account.opening_balance,
                closing_balance: account.closing_balance,
                total_debit: account.total_debit,
                total_credit: account.total_credit,
                transaction_count: account.transaction_count,
                reconciliation: {
                    reconciled: account.reconciliation.reconciled,
                    unreconciled: account.reconciliation.unreconciled,
                    disputed: account.reconciliation.disputed,
                },
            }));

            setAllSummaryData(transformedData);
        } catch (err) {
            console.error('Failed to fetch bank book summary:', err);
            setError(err instanceof Error ? err.message : 'Failed to fetch bank book summary');
            setAllSummaryData([]);
        } finally {
            setLoading(false);
        }
    }, [tenantId, filters]);

    useEffect(() => {
        let filteredData = allSummaryData;

        if (searchTerm && searchTerm.length >= 3) {
            const searchLower = searchTerm.toLowerCase();
            filteredData = allSummaryData.filter(
                (account) =>
                    account.bank_name.toLowerCase().includes(searchLower) ||
                    account.currency.toLowerCase().includes(searchLower) ||
                    account.account_id.toLowerCase().includes(searchLower),
            );
        }

        if (filters.currency) {
            filteredData = filteredData.filter((account) => account.currency === filters.currency);
        }

        if (filters.account_id) {
            filteredData = filteredData.filter(
                (account) => account.account_id === filters.account_id,
            );
        }

        const startIndex = (currentPage - 1) * pageSize;
        const paginatedData = filteredData.slice(startIndex, startIndex + pageSize);

        setSummaryData(paginatedData);
        setTotalCount(filteredData.length);
    }, [allSummaryData, searchTerm, currentPage, pageSize, filters]);

    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, filters]);

    useEffect(() => {
        loadSummaryData();
    }, [loadSummaryData]);

    const handlePageChange = (newPage: number, newRowsPerPage: number) => {
        if (newRowsPerPage !== pageSize) {
            setPageSize(newRowsPerPage);
            setCurrentPage(1);
        } else {
            setCurrentPage(newPage);
        }
    };

    if (error && !loading) {
        return (
            <div className="rounded-md border border-red-200 bg-red-50 p-4">
                <h3 className="font-medium text-red-800">Error Loading Bank Book Summary</h3>
                <p className="mt-1 text-red-600">{error}</p>
                <button
                    onClick={() => loadSummaryData()}
                    className="mt-2 rounded bg-red-600 px-4 py-2 text-white hover:bg-red-700"
                >
                    Retry
                </button>
            </div>
        );
    }

    return (
        <BankBookSummaryTable
            tenantId={tenantId || ''}
            data={summaryData}
            loading={loading}
            currentPage={currentPage}
            totalCount={totalCount}
            rowsPerPage={pageSize}
            onPageChange={handlePageChange}
        />
    );
}
