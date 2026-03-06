'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/lib/store';
import WithdrawalReportsTable from '@/components/Tables/Payment/WithdrawalReportsTable';
import DepositReportsTable from '@/components/Tables/Payment/DepositReportsTable';
import ReportsFilterPanel from '@/components/Sheet/payment/reportsFilterPanel';
import EditDepositModal from '@/components/Modal/Payment/editDeposit';
import { useDebounce } from '@/hooks/useDebounce';
import {
    setLoading as setWithdrawalLoading,
    setError as setWithdrawalError,
    setWithdrawals,
    setPagination as setWithdrawalPagination,
    setCurrentPage as setWithdrawalCurrentPage,
    setPageSize as setWithdrawalPageSize,
    setSearchTerm as setWithdrawalSearchTerm,
    setFilters as setWithdrawalFilters,
    WithdrawalReportsFilterState,
} from '@/lib/store/slices/tableSlices/Payment/withdrawalReportsTableSlice';
import {
    setLoading as setDepositLoading,
    setError as setDepositError,
    setDeposits,
    setPagination as setDepositPagination,
    setCurrentPage as setDepositCurrentPage,
    setPageSize as setDepositPageSize,
    setSearchTerm as setDepositSearchTerm,
    setFilters as setDepositFilters,
    DepositReportsFilterState,
} from '@/lib/store/slices/tableSlices/Payment/depositReportsTableSlice';
import { fetchWithdrawals, FetchWithdrawalsParams } from '@/data/api/Payment/withdrawalTable';
import { fetchDeposits, FetchDepositsParams } from '@/data/api/Payment/depositTable';
import {
    ReportHeader,
    SummaryCards,
    ReportsTabs,
    SearchAndFilterBar,
    ErrorDisplay,
} from './components/ReportsSubComponents';

interface SummaryStats {
    totalDepositCount: number;
    totalDepositMembers: number;
    totalDepositAmount: number;
    totalMembersWhoWithdrew: number;
    totalWithdrawalCount: number;
    totalWithdrawalAmount: number;
}

const TABS = [
    { key: 'deposit', label: 'Deposit Report' },
    { key: 'withdrawal', label: 'Withdrawal Report' },
];

export default function DepositWithdrawalReportsPage() {
    const dispatch = useDispatch();
    const { tenantId } = useSelector((state: RootState) => state.tenantConfiguration);

    const {
        withdrawals,
        loading: withdrawalLoading,
        error: withdrawalError,
        currentPage: withdrawalCurrentPage,
        totalCount: withdrawalTotalCount,
        pageSize: withdrawalPageSize,
        filters: withdrawalFilters,
    } = useSelector((state: RootState) => state.withdrawalReports);

    const {
        deposits,
        loading: depositLoading,
        error: depositError,
        currentPage: depositCurrentPage,
        totalCount: depositTotalCount,
        pageSize: depositPageSize,
        filters: depositFilters,
    } = useSelector((state: RootState) => state.depositReports);

    const withdrawalSearchTerm = withdrawalFilters.searchTerm || '';
    const depositSearchTerm = depositFilters.searchTerm || '';

    const [activeTab, setActiveTab] = useState('deposit');
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [summaryStats, setSummaryStats] = useState<SummaryStats>({
        totalDepositCount: 0,
        totalDepositMembers: 0,
        totalDepositAmount: 0,
        totalMembersWhoWithdrew: 0,
        totalWithdrawalCount: 0,
        totalWithdrawalAmount: 0,
    });

    const loadWithdrawals = useCallback(async () => {
        if (!tenantId || activeTab !== 'withdrawal') {
            return;
        }

        dispatch(setWithdrawalLoading(true));
        dispatch(setWithdrawalError(null));

        try {
            const params: FetchWithdrawalsParams = {
                page: withdrawalCurrentPage,
                page_size: withdrawalPageSize,
            };

            if (withdrawalSearchTerm && withdrawalSearchTerm.length >= 2) {
                params.search = withdrawalSearchTerm;
            }

            if (withdrawalFilters.affiliate_code) {
                params.search_affiliate = withdrawalFilters.affiliate_code;
            }
            if (withdrawalFilters.username) {
                params.search_username = withdrawalFilters.username;
            }
            if (withdrawalFilters.currency) {
                params.currency = withdrawalFilters.currency;
            }
            if (withdrawalFilters.approver) {
                params.search_approved_by = withdrawalFilters.approver;
            }

            const bankDetails = [
                withdrawalFilters.bank_name,
                withdrawalFilters.account_name,
                withdrawalFilters.account_number,
            ]
                .filter(Boolean)
                .join(' ');

            if (bankDetails) {
                params.search_bank_account = bankDetails;
            }

            if (withdrawalFilters.date_from) {
                params.date_from = Math.floor(withdrawalFilters.date_from.getTime() / 1000);
            }
            if (withdrawalFilters.date_to) {
                params.date_to = Math.floor(withdrawalFilters.date_to.getTime() / 1000);
            }

            if (withdrawalFilters.transaction_type) {
                params.sort_by = 'created_at';
            }

            const data = await fetchWithdrawals(params);

            if (!data || !data.withdrawals) {
                throw new Error('Invalid response format');
            }

            dispatch(setWithdrawals(data.withdrawals));
            dispatch(
                setWithdrawalPagination({
                    currentPage: data.page ?? withdrawalCurrentPage,
                    totalPages: data.total_pages ?? 1,
                    totalCount: data.total_count ?? 0,
                }),
            );

            const uniqueWithdrawers = new Set(data.withdrawals.map((w) => w.user_id));
            const completedWithdrawals = data.withdrawals.filter((w) => w.status === 'completed');
            const totalWithdrawalAmount = completedWithdrawals.reduce(
                (sum, w) => sum + w.amount,
                0,
            );

            setSummaryStats((prev) => ({
                ...prev,
                totalMembersWhoWithdrew: uniqueWithdrawers.size,
                totalWithdrawalCount: completedWithdrawals.length,
                totalWithdrawalAmount: totalWithdrawalAmount,
            }));
        } catch (err) {
            console.error('Failed to fetch withdrawals:', err);
            dispatch(
                setWithdrawalError(
                    err instanceof Error ? err.message : 'Failed to fetch withdrawals',
                ),
            );
            dispatch(setWithdrawals([]));
            dispatch(
                setWithdrawalPagination({
                    currentPage: 1,
                    totalPages: 1,
                    totalCount: 0,
                }),
            );
        } finally {
            dispatch(setWithdrawalLoading(false));
        }
    }, [
        tenantId,
        dispatch,
        withdrawalCurrentPage,
        withdrawalPageSize,
        withdrawalSearchTerm,
        withdrawalFilters,
        activeTab,
    ]);

    const loadDeposits = useCallback(async () => {
        if (!tenantId || activeTab !== 'deposit') {
            return;
        }

        dispatch(setDepositLoading(true));
        dispatch(setDepositError(null));

        try {
            const params: FetchDepositsParams = {
                page: depositCurrentPage,
                page_size: depositPageSize,
            };

            if (depositSearchTerm && depositSearchTerm.length >= 2) {
                params.search = depositSearchTerm;
            }

            if (depositFilters.status) {
                params.status = depositFilters.status;
            }
            if (depositFilters.currency) {
                params.currency = depositFilters.currency;
            }
            if (depositFilters.deposit_type) {
                params.deposit_type = depositFilters.deposit_type;
            }
            if (depositFilters.date_from) {
                params.date_from = depositFilters.date_from;
            }
            if (depositFilters.date_to) {
                params.date_to = depositFilters.date_to;
            }
            if (depositFilters.search_username) {
                params.search_username = depositFilters.search_username;
            }
            if (depositFilters.search_affiliate) {
                params.search_affiliate = depositFilters.search_affiliate;
            }
            if (depositFilters.search_reference) {
                params.search_reference = depositFilters.search_reference;
            }
            if (depositFilters.gateway_id) {
                params.gateway_id = depositFilters.gateway_id;
            }
            if (depositFilters.sort_by) {
                params.sort_by = depositFilters.sort_by as 'created_at' | 'amount' | 'status';
            }
            if (depositFilters.sort_order) {
                params.sort_order = depositFilters.sort_order;
            }

            const data = await fetchDeposits(params);

            if (!data || !data.deposits) {
                throw new Error('Invalid response format');
            }

            dispatch(setDeposits(data.deposits));
            dispatch(
                setDepositPagination({
                    currentPage: data.page ?? depositCurrentPage,
                    totalPages: data.total_pages ?? 1,
                    totalCount: data.total_count ?? 0,
                }),
            );

            const uniqueDepositors = new Set(data.deposits.map((d) => d.user_id));
            const completedDeposits = data.deposits.filter((d) => d.status === 'completed');
            const totalDepositAmount = completedDeposits.reduce((sum, d) => sum + d.amount, 0);

            setSummaryStats((prev) => ({
                ...prev,
                totalDepositCount: completedDeposits.length,
                totalDepositMembers: uniqueDepositors.size,
                totalDepositAmount: totalDepositAmount,
            }));
        } catch (err) {
            console.error('Failed to fetch deposits:', err);
            dispatch(
                setDepositError(err instanceof Error ? err.message : 'Failed to fetch deposits'),
            );
            dispatch(setDeposits([]));
            dispatch(
                setDepositPagination({
                    currentPage: 1,
                    totalPages: 1,
                    totalCount: 0,
                }),
            );
        } finally {
            dispatch(setDepositLoading(false));
        }
    }, [
        tenantId,
        dispatch,
        depositCurrentPage,
        depositPageSize,
        depositSearchTerm,
        depositFilters,
        activeTab,
    ]);

    const debouncedLoadWithdrawals = useDebounce(loadWithdrawals, 500);
    const debouncedLoadDeposits = useDebounce(loadDeposits, 500);

    useEffect(() => {
        if (activeTab === 'withdrawal') {
            debouncedLoadWithdrawals();
        } else {
            debouncedLoadDeposits();
        }
    }, [activeTab, debouncedLoadWithdrawals, debouncedLoadDeposits]);

    const handlePageChange = useCallback(
        (newPage: number, newRowsPerPage: number) => {
            if (activeTab === 'withdrawal') {
                if (newRowsPerPage !== withdrawalPageSize) {
                    dispatch(setWithdrawalPageSize(newRowsPerPage));
                } else {
                    dispatch(setWithdrawalCurrentPage(newPage));
                }
            } else {
                if (newRowsPerPage !== depositPageSize) {
                    dispatch(setDepositPageSize(newRowsPerPage));
                } else {
                    dispatch(setDepositCurrentPage(newPage));
                }
            }
        },
        [dispatch, activeTab, withdrawalPageSize, depositPageSize],
    );

    const handleSearchChange = (term: string) => {
        if (activeTab === 'withdrawal') {
            dispatch(setWithdrawalSearchTerm(term));
        } else {
            dispatch(setDepositSearchTerm(term));
        }
    };

    const handleFilterChange = (
        newFilters: WithdrawalReportsFilterState | DepositReportsFilterState,
    ) => {
        if (activeTab === 'withdrawal') {
            dispatch(setWithdrawalFilters(newFilters as WithdrawalReportsFilterState));
        } else {
            dispatch(setDepositFilters(newFilters as DepositReportsFilterState));
        }
    };

    const handleTabChange = (tabKey: string) => {
        setActiveTab(tabKey);
        if (tabKey === 'withdrawal') {
            dispatch(setWithdrawalCurrentPage(1));
        } else {
            dispatch(setDepositCurrentPage(1));
        }
    };

    const handleFilterClick = () => {
        setIsFilterOpen(true);
    };

    const currentLoading = activeTab === 'withdrawal' ? withdrawalLoading : depositLoading;
    const currentError = activeTab === 'withdrawal' ? withdrawalError : depositError;
    const currentSearchTerm = activeTab === 'withdrawal' ? withdrawalSearchTerm : depositSearchTerm;

    const tabContent = useMemo(() => {
        if (activeTab === 'deposit') {
            return (
                <DepositReportsTable
                    deposits={deposits}
                    loading={depositLoading}
                    currentPage={depositCurrentPage}
                    totalCount={depositTotalCount}
                    rowsPerPage={depositPageSize}
                    onPageChange={handlePageChange}
                />
            );
        }

        return (
            <WithdrawalReportsTable
                withdrawals={withdrawals}
                loading={withdrawalLoading}
                currentPage={withdrawalCurrentPage}
                totalCount={withdrawalTotalCount}
                rowsPerPage={withdrawalPageSize}
                onPageChange={handlePageChange}
            />
        );
    }, [
        activeTab,
        deposits,
        depositLoading,
        depositCurrentPage,
        depositTotalCount,
        depositPageSize,
        withdrawals,
        withdrawalLoading,
        withdrawalCurrentPage,
        withdrawalTotalCount,
        withdrawalPageSize,
        handlePageChange,
    ]);

    if (currentError && !currentLoading) {
        return (
            <ErrorDisplay
                error={currentError}
                onRetry={() => (activeTab === 'withdrawal' ? loadWithdrawals() : loadDeposits())}
            />
        );
    }

    return (
        <div className="w-full">
            <div className="px-8 py-2">
                <div className="mt-4 flex-shrink-0 space-y-4">
                    <ReportHeader title="Deposit & Withdrawal Reports" />

                    <SummaryCards stats={summaryStats} />

                    <ReportsTabs tabs={TABS} activeTab={activeTab} onTabChange={handleTabChange} />

                    <SearchAndFilterBar
                        searchTerm={currentSearchTerm}
                        onSearchChange={handleSearchChange}
                        onFilterClick={handleFilterClick}
                        activeTab={activeTab}
                        placeholder={
                            activeTab === 'withdrawal'
                                ? 'Search withdrawal reports (username, affiliate code, reference, etc.)'
                                : 'Search deposit reports (username, affiliate code, reference, etc.)'
                        }
                    />
                </div>

                <div className="mt-4 flex-1">{tabContent}</div>

                <ReportsFilterPanel
                    isOpen={isFilterOpen}
                    onOpenChange={setIsFilterOpen}
                    onFiltersChange={handleFilterChange}
                    withdrawalFilters={withdrawalFilters}
                    depositFilters={depositFilters}
                    activeTab={activeTab as 'deposit' | 'withdrawal'}
                />

                <EditDepositModal />
            </div>
        </div>
    );
}
