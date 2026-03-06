'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { Filter } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import Searchbar from '@/components/Search/Search';
import { RootState } from '@/lib/store';
import WithdrawalRequestTable from '@/components/Tables/Payment/WithdrawalRequestTable';
import WithdrawalRequestFilterPanel from '@/components/Sheet/payment/withdrawalRequestFilterPanel';
import ReviewWithdrawalModal from '@/components/Modal/Payment/reviewWithdrawalModal';
import { useDebounce } from '@/hooks/useDebounce';
import {
    setLoading,
    setError,
    setWithdrawals,
    setPagination,
    setCurrentPage,
    setPageSize,
    setSearchTerm,
    setFilters,
    clearFilters,
    WithdrawalRequestFilterState,
} from '@/lib/store/slices/tableSlices/Payment/withdrawalRequestTableSlice';
import { fetchWithdrawals, FetchWithdrawalsParams } from '@/data/api/Payment/withdrawalTable';

const filterToParamMap: Record<string, keyof FetchWithdrawalsParams> = {
    status: 'status',
    checking: 'checking',
    currency: 'currency',
    search_username: 'search_username',
    search_user_id: 'search_user_id',
    search_reference: 'search_reference',
    search_device_id: 'search_device_id',
    search_ip: 'search_ip',
    search_affiliate: 'search_affiliate',
    search_approved_by: 'search_approved_by',
    search_bank_account: 'search_bank_account',
    search_risk_flags: 'search_risk_flags',
    user_id: 'user_id',
    affiliate_code: 'affiliate_code',
    reference_number: 'reference_number',
    withdrawal_type: 'search',
};

function convertFiltersToApiParams(
    filters: WithdrawalRequestFilterState,
): Partial<FetchWithdrawalsParams> {
    const params: Partial<FetchWithdrawalsParams> = {};

    for (const key in filters) {
        const value = filters[key as keyof WithdrawalRequestFilterState];

        if (value === undefined || value === '' || key === 'searchTerm') {
            continue;
        }

        const mappedKey = filterToParamMap[key];

        if (mappedKey) {
            if (key === 'date_from' || key === 'date_to') {
                params[mappedKey] = Math.floor((value as Date).getTime() / 1000) as number &
                    string &
                    boolean;
            } else {
                params[mappedKey] = value as string & number & boolean;
            }
        }
    }

    return params;
}

function hasActiveFilters(filters: WithdrawalRequestFilterState): boolean {
    return Object.entries(filters).some(
        ([key, value]) => key !== 'searchTerm' && value !== undefined && value !== '',
    );
}

function getActiveFilterDescriptions(filters: WithdrawalRequestFilterState): string[] {
    const descriptions: string[] = [];

    if (filters.status) {
        descriptions.push(
            `Status: ${filters.status.charAt(0).toUpperCase() + filters.status.slice(1)}`,
        );
    }

    if (filters.checking !== undefined) {
        descriptions.push(`Under Review: ${filters.checking ? 'Yes' : 'No'}`);
    }

    if (filters.currency) {
        descriptions.push(`Currency: ${filters.currency}`);
    }

    if (filters.withdrawal_type) {
        descriptions.push(
            `Type: ${filters.withdrawal_type
                .replace(/_/g, ' ')
                .toLowerCase()
                .replace(/\b\w/g, (l: string) => l.toUpperCase())}`,
        );
    }

    if (filters.date_from || filters.date_to) {
        const fromDate = filters.date_from ? filters.date_from.toLocaleDateString() : '';
        const toDate = filters.date_to ? filters.date_to.toLocaleDateString() : '';
        if (fromDate && toDate) {
            descriptions.push(`Date: ${fromDate} - ${toDate}`);
        } else if (fromDate) {
            descriptions.push(`From: ${fromDate}`);
        } else if (toDate) {
            descriptions.push(`Until: ${toDate}`);
        }
    }

    if (filters.search_username) {
        descriptions.push(`Username: ${filters.search_username}`);
    }

    if (filters.search_reference) {
        descriptions.push(`Reference: ${filters.search_reference}`);
    }

    if (filters.search_affiliate) {
        descriptions.push(`Affiliate: ${filters.search_affiliate}`);
    }

    return descriptions;
}

export default function WithdrawalRequestPage() {
    const dispatch = useDispatch();
    const { tenantId } = useSelector((state: RootState) => state.tenantConfiguration);
    const { withdrawals, loading, error, currentPage, totalCount, pageSize, filters } = useSelector(
        (state: RootState) => state.withdrawalRequest,
    );

    const searchTerm = filters.searchTerm || '';

    const [isFilterOpen, setIsFilterOpen] = useState(false);

    const loadWithdrawals = useCallback(async () => {
        if (!tenantId) {
            dispatch(setError('No tenant ID available'));
            return;
        }

        dispatch(setLoading(true));
        dispatch(setError(null));

        try {
            const filterParams = convertFiltersToApiParams(filters);

            const params: FetchWithdrawalsParams = {
                page: currentPage,
                page_size: pageSize,
                ...filterParams,
            };

            if (searchTerm && searchTerm.length >= 2) {
                params.search = searchTerm;
            }

            const data = await fetchWithdrawals(params);

            if (!data || !data.withdrawals) {
                throw new Error('Invalid response format');
            }

            dispatch(setWithdrawals(data.withdrawals));
            dispatch(
                setPagination({
                    currentPage: data.page ?? currentPage,
                    totalPages: data.total_pages ?? 1,
                    totalCount: data.total_count ?? 0,
                }),
            );
        } catch (err) {
            console.error('Failed to fetch withdrawals:', err);
            dispatch(setError(err instanceof Error ? err.message : 'Failed to fetch withdrawals'));
            dispatch(setWithdrawals([]));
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
    }, [tenantId, dispatch, currentPage, pageSize, searchTerm, filters]);

    const debouncedLoadWithdrawals = useDebounce(loadWithdrawals, 500);

    useEffect(() => {
        debouncedLoadWithdrawals();
    }, [debouncedLoadWithdrawals]);

    const transformedWithdrawals = useMemo(
        () =>
            withdrawals
                .filter((withdrawal) => withdrawal?.withdrawal_id)
                .map((withdrawal) => ({
                    id: withdrawal.withdrawal_id,
                    withdrawalId:
                        withdrawal.withdrawal_id.split('-')[1]?.substring(0, 6) || '100012',
                    username: withdrawal.username,
                    userTags: withdrawal.user_tags,
                    amount: withdrawal.amount,
                    currency: withdrawal.currency,
                    status: withdrawal.status,
                    withdrawalType: withdrawal.withdrawal_type,
                    createdAt: withdrawal.created_at,
                    originalWithdrawal: withdrawal,
                })),
        [withdrawals],
    );

    const handlePageChange = useCallback(
        (newPage: number, newRowsPerPage: number) => {
            if (newRowsPerPage !== pageSize) {
                dispatch(setPageSize(newRowsPerPage));
            } else {
                dispatch(setCurrentPage(newPage));
            }
        },
        [dispatch, pageSize],
    );

    const handleClearAllFilters = () => {
        dispatch(clearFilters());
    };

    const handleSearchChange = (term: string) => {
        dispatch(setSearchTerm(term));
    };

    const handleFilterClick = () => {
        setIsFilterOpen(true);
    };

    const handleFiltersChange = (newFilters: WithdrawalRequestFilterState) => {
        dispatch(setFilters(newFilters));
    };

    if (error && !loading) {
        return (
            <div className="px-8 py-2">
                <div className="rounded-md border border-red-200 bg-red-50 p-4">
                    <h3 className="font-medium text-red-800">Error Loading Withdrawal Requests</h3>
                    <p className="mt-1 text-red-600">{error}</p>
                    <button
                        onClick={() => loadWithdrawals()}
                        className="mt-2 rounded bg-red-600 px-4 py-2 text-white hover:bg-red-700"
                        aria-label="Retry loading withdrawals"
                    >
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="w-full">
            <div className="px-8 py-2">
                <div className="mt-4 flex-shrink-0 space-y-4">
                    <div className="flex items-center justify-between">
                        <h1 className="text-xl font-semibold text-[#222222]">Withdrawal Request</h1>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                        <div className="w-full">
                            <Searchbar
                                triggerType="header"
                                color="#ffffff"
                                searchTerm={searchTerm}
                                onSearchChange={handleSearchChange}
                                placeholder="Search for withdrawal request"
                            />
                        </div>
                        <div className="flex gap-2">
                            <button
                                className="flex h-[45px] items-center justify-center gap-[10px] rounded-[10px] border border-[#E0E0E0] bg-[#EEE] px-5 transition-colors hover:bg-gray-200"
                                onClick={handleFilterClick}
                                aria-label="Open filter panel"
                            >
                                <Filter className="h-4 w-4" />
                                <span>Filter</span>
                            </button>
                        </div>
                    </div>

                    {hasActiveFilters(filters) && (
                        <div className="flex flex-wrap gap-2">
                            <span className="text-sm text-gray-600">Active filters:</span>
                            {getActiveFilterDescriptions(filters).map((description, index) => (
                                <span
                                    key={index}
                                    className="rounded bg-blue-100 px-2 py-1 text-xs text-blue-800"
                                >
                                    {description}
                                </span>
                            ))}
                            <button
                                onClick={handleClearAllFilters}
                                className="rounded bg-gray-100 px-2 py-1 text-xs text-gray-600 hover:bg-gray-200"
                                aria-label="Clear all filters"
                            >
                                Clear all
                            </button>
                        </div>
                    )}
                </div>

                <div className="mt-4 flex-1">
                    <WithdrawalRequestTable
                        withdrawals={transformedWithdrawals.map((w) => w.originalWithdrawal)}
                        loading={loading}
                        currentPage={currentPage}
                        totalCount={totalCount}
                        rowsPerPage={pageSize}
                        onPageChange={handlePageChange}
                    />
                </div>
            </div>
            <ReviewWithdrawalModal />
            <WithdrawalRequestFilterPanel
                isOpen={isFilterOpen}
                onOpenChange={setIsFilterOpen}
                onFiltersChange={handleFiltersChange}
                currentFilters={filters}
            />
        </div>
    );
}
