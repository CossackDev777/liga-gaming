'use client';

import { useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchBankAccounts } from '@/data/api/Payment/bankBookTable';
import { RootState } from '@/lib/store';
import { BankAccount } from '@/types/paymentTypes';
import BankBookRecordTable from '@/components/Tables/Payment/BankBookRecordTable';
import {
    setLoading,
    setError,
    setAccounts,
    setPagination,
    setCurrentPage,
    setPageSize,
    setSearchTerm,
    setSortBy,
    setSortOrder,
} from '@/lib/store/slices/tableSlices/Payment/bankBookRecordTableSlice';
import {
    BankBookRecordFilterState,
    defaultBankBookRecordFilterState,
} from '@/components/Sheet/payment/bankBookManagementFilterPanel';

interface BankBookRecordTabProps {
    searchTerm?: string;
    onSearchChange?: (term: string) => void;
    onAccountClick?: (account: BankAccount) => void;
    filters?: BankBookRecordFilterState;
}

export default function BankBookRecordTab({
    searchTerm = '',
    onAccountClick,
    filters = defaultBankBookRecordFilterState,
}: BankBookRecordTabProps) {
    const dispatch = useDispatch();
    const { tenantId } = useSelector((state: RootState) => state.tenantConfiguration);
    const {
        accounts,
        loading,
        error,
        currentPage,
        totalCount,
        pageSize,
        searchTerm: localSearchTerm,
        sortBy,
        sortOrder,
    } = useSelector((state: RootState) => state.bankBookRecord);

    const effectiveSearchTerm = searchTerm || localSearchTerm;

    const loadAccounts = useCallback(
        async (
            page = currentPage,
            search = effectiveSearchTerm,
            currentPageSize = pageSize,
            currentSortBy = sortBy,
            currentSortOrder = sortOrder,
        ) => {
            if (!tenantId) {
                dispatch(setError('No tenant ID available'));
                return;
            }

            dispatch(setLoading(true));
            dispatch(setError(null));

            try {
                const data = await fetchBankAccounts({
                    type: filters.account_type || 'all',
                    currency: filters.currency,
                    status: filters.status,
                });

                if (!data || !data.accounts) {
                    throw new Error('Invalid response format');
                }

                let filteredAccounts = data.accounts;

                if (search && search.length >= 3) {
                    const searchLower = search.toLowerCase();
                    filteredAccounts = filteredAccounts.filter(
                        (account: BankAccount) =>
                            account.account_name.toLowerCase().includes(searchLower) ||
                            account.currency.toLowerCase().includes(searchLower) ||
                            account.account_id.toLowerCase().includes(searchLower),
                    );
                }

                if (filters.account_type && filters.account_type !== 'all') {
                    filteredAccounts = filteredAccounts.filter(
                        (account: BankAccount) => account.account_type === filters.account_type,
                    );
                }

                if (filters.currency) {
                    filteredAccounts = filteredAccounts.filter(
                        (account: BankAccount) => account.currency === filters.currency,
                    );
                }

                filteredAccounts.sort((a: BankAccount, b: BankAccount) => {
                    let aValue: string | number;
                    let bValue: string | number;

                    switch (currentSortBy) {
                        case 'current_balance':
                            aValue = a.current_balance;
                            bValue = b.current_balance;
                            break;
                        case 'account_name':
                            aValue = a.account_name.toLowerCase();
                            bValue = b.account_name.toLowerCase();
                            break;
                        default:
                            aValue = a.current_balance;
                            bValue = b.current_balance;
                    }

                    if (currentSortOrder === 'asc') {
                        return aValue > bValue ? 1 : -1;
                    } else {
                        return aValue < bValue ? 1 : -1;
                    }
                });

                const startIndex = (page - 1) * currentPageSize;
                const paginatedAccounts = filteredAccounts.slice(
                    startIndex,
                    startIndex + currentPageSize,
                );
                const totalPages = Math.ceil(filteredAccounts.length / currentPageSize);

                dispatch(setAccounts(paginatedAccounts));
                dispatch(
                    setPagination({
                        currentPage: page,
                        totalPages,
                        totalCount: filteredAccounts.length,
                    }),
                );
            } catch (err) {
                console.error('Failed to fetch bank accounts:', err);
                dispatch(
                    setError(err instanceof Error ? err.message : 'Failed to fetch bank accounts'),
                );
                dispatch(setAccounts([]));
                dispatch(
                    setPagination({
                        currentPage: 1,
                        totalPages: 1,
                        totalCount: 0,
                    }),
                );
            } finally {
                dispatch(setLoading(false));
            }
        },
        [
            tenantId,
            currentPage,
            effectiveSearchTerm,
            pageSize,
            sortBy,
            sortOrder,
            filters,
            dispatch,
        ],
    );

    useEffect(() => {
        loadAccounts();
    }, [loadAccounts]);

    useEffect(() => {
        if (searchTerm !== undefined) {
            dispatch(setSearchTerm(searchTerm));
            if (currentPage !== 1) {
                dispatch(setCurrentPage(1));
            } else {
                loadAccounts(1, searchTerm, pageSize, sortBy, sortOrder);
            }
        }
    }, [searchTerm, dispatch, loadAccounts, currentPage, pageSize, sortBy, sortOrder]);

    useEffect(() => {
        if (currentPage !== 1) {
            dispatch(setCurrentPage(1));
        } else {
            loadAccounts(1, effectiveSearchTerm, pageSize, sortBy, sortOrder);
        }
    }, [
        filters,
        dispatch,
        loadAccounts,
        currentPage,
        effectiveSearchTerm,
        pageSize,
        sortBy,
        sortOrder,
    ]);

    const handlePageChange = (newPage: number, newRowsPerPage: number) => {
        if (newRowsPerPage !== pageSize) {
            dispatch(setPageSize(newRowsPerPage));
        } else {
            dispatch(setCurrentPage(newPage));
        }
    };

    const handleSortChange = (newSortBy: string, newSortOrder: 'asc' | 'desc') => {
        dispatch(setSortBy(newSortBy));
        dispatch(setSortOrder(newSortOrder));
    };

    const handleAccountClick = (account: BankAccount) => {
        if (onAccountClick) {
            onAccountClick(account);
        }
    };

    if (error && !loading) {
        return (
            <div className="rounded-md border border-red-200 bg-red-50 p-4">
                <h3 className="font-medium text-red-800">Error Loading Accounts</h3>
                <p className="mt-1 text-red-600">{error}</p>
                <button
                    onClick={() =>
                        loadAccounts(1, effectiveSearchTerm, pageSize, sortBy, sortOrder)
                    }
                    className="mt-2 rounded bg-red-600 px-4 py-2 text-white hover:bg-red-700"
                >
                    Retry
                </button>
            </div>
        );
    }

    return (
        <BankBookRecordTable
            tenantId={tenantId || ''}
            accounts={accounts}
            loading={loading}
            currentPage={currentPage}
            totalCount={totalCount}
            rowsPerPage={pageSize}
            searchTerm={effectiveSearchTerm}
            sortBy={sortBy}
            sortOrder={sortOrder}
            onPageChange={handlePageChange}
            onSortChange={handleSortChange}
            onAccountClick={handleAccountClick}
        />
    );
}
