'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { Filter } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';

import Searchbar from '@/components/Search/Search';
import { RootState } from '@/lib/store';
import DepositRequestTable from '@/components/Tables/Payment/DepositRequestTable';
import DepositRequestFilterPanel from '@/components/Sheet/payment/depositRequestFilterPanel';
import { useDebounce } from '@/hooks/useDebounce';
import {
    setLoading,
    setError,
    setDeposits,
    setPagination,
    setCurrentPage,
    setPageSize,
    setSearchTerm,
    setFilters,
    clearFilters,
    DepositRequestFilterState,
} from '@/lib/store/slices/tableSlices/Payment/depositRequestTableSlice';
import { fetchDeposits } from '@/data/api/Payment/depositTable';
import { FetchDepositsParams } from '@/types/paymentTypes';
import { openModal as openDepositModal } from '@/lib/store/slices/modalSlices/Payment/depositModalSlice';
import DepositModal from '@/components/Modal/Payment/depositModal';
import ReviewDepositModal from '@/components/Modal/Payment/reviewDepositModal';

const filterToParamMap: Record<string, keyof FetchDepositsParams> = {
    status: 'status',
    checking: 'checking',
    currency: 'currency',
    deposit_type: 'deposit_type',
    search_username: 'search_username',
    search_user_id: 'search_user_id',
    search_reference: 'search_reference',
    search_device_id: 'search_device_id',
    search_ip: 'search_ip',
    search_affiliate: 'search_affiliate',
    search_approved_by: 'search_approved_by',
    search_bank_account: 'search_bank_account',
    user_id: 'user_id',
    affiliate_code: 'affiliate_code',
    gateway_id: 'gateway_id',
    sort_by: 'sort_by',
    sort_order: 'sort_order',
};

function convertFiltersToApiParams(
    filters: DepositRequestFilterState,
): Partial<FetchDepositsParams> {
    const params: Partial<FetchDepositsParams> = {};

    for (const key in filters) {
        const value = filters[key as keyof DepositRequestFilterState];

        if (
            value === undefined ||
            value === '' ||
            key === 'searchTerm' ||
            key === 'depositStatuses'
        ) {
            continue;
        }

        const mappedKey = filterToParamMap[key];

        if (mappedKey) {
            if (key === 'date_from' || key === 'date_to') {
                params[mappedKey] = value as number & string & boolean;
            } else {
                params[mappedKey] = value as string & number & boolean;
            }
        }
    }

    return params;
}

function hasActiveFilters(filters: DepositRequestFilterState): boolean {
    return Object.entries(filters).some(
        ([key, value]) =>
            key !== 'searchTerm' &&
            key !== 'depositStatuses' &&
            value !== undefined &&
            value !== '',
    );
}

function getActiveFilterDescriptions(filters: DepositRequestFilterState): string[] {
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

    if (filters.deposit_type) {
        descriptions.push(
            `Type: ${filters.deposit_type
                .replace(/_/g, ' ')
                .toLowerCase()
                .replace(/\b\w/g, (l: string) => l.toUpperCase())}`,
        );
    }

    if (filters.date_from || filters.date_to) {
        const fromDate = filters.date_from
            ? new Date(filters.date_from * 1000).toLocaleDateString()
            : '';
        const toDate = filters.date_to ? new Date(filters.date_to * 1000).toLocaleDateString() : '';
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

    if (filters.sort_by) {
        const direction = filters.sort_order === 'asc' ? 'A-Z' : 'Z-A';
        descriptions.push(`Sort: ${filters.sort_by} (${direction})`);
    }

    return descriptions;
}

export default function DepositRequestPage() {
    const dispatch = useDispatch();
    const { tenantId } = useSelector((state: RootState) => state.tenantConfiguration);
    const { deposits, loading, error, currentPage, totalCount, pageSize, filters } = useSelector(
        (state: RootState) => state.depositRequest,
    );

    const searchTerm = filters.searchTerm || '';

    const [isFilterOpen, setIsFilterOpen] = useState(false);

    const loadDeposits = useCallback(async () => {
        if (!tenantId) {
            dispatch(setError('No tenant ID available'));
            return;
        }

        dispatch(setLoading(true));
        dispatch(setError(null));

        try {
            const filterParams = convertFiltersToApiParams(filters);

            // Note: tenantId is now sent via X-Tenant-ID header, not as a parameter
            const params: FetchDepositsParams = {
                page: currentPage,
                page_size: pageSize,
                ...filterParams,
            };

            if (searchTerm && searchTerm.length >= 2) {
                params.search = searchTerm;
            }

            const data = await fetchDeposits(params);

            if (!data || !data.deposits) {
                throw new Error('Invalid response format');
            }

            dispatch(setDeposits(data.deposits));
            dispatch(
                setPagination({
                    currentPage: data.page ?? currentPage,
                    totalPages: data.total_pages ?? 1,
                    totalCount: data.total_count ?? 0,
                }),
            );
        } catch (err) {
            console.error('Failed to fetch deposits:', err);
            dispatch(setError(err instanceof Error ? err.message : 'Failed to fetch deposits'));
            dispatch(setDeposits([]));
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

    const debouncedLoadDeposits = useDebounce(loadDeposits, 500);

    useEffect(() => {
        debouncedLoadDeposits();
    }, [debouncedLoadDeposits]);

    const transformedDeposits = useMemo(
        () =>
            deposits
                .filter((deposit) => deposit?.deposit_id)
                .map((deposit) => ({
                    id: deposit.deposit_id,
                    depositId: deposit.deposit_id.split('-')[1]?.substring(0, 6) || '100012',
                    username: deposit.username,
                    userTags: deposit.user_tags,
                    amount: deposit.amount,
                    currency: deposit.currency,
                    status: deposit.status,
                    depositType: deposit.deposit_type,
                    createdAt: deposit.created_at,
                    originalDeposit: deposit,
                })),
        [deposits],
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

    const handleCreateDeposit = () => {
        if (!tenantId) {
            toast.error('No tenant selected');
            return;
        }

        dispatch(
            openDepositModal({
                tenantId: tenantId,
            }),
        );
    };

    const handleFiltersChange = (newFilters: DepositRequestFilterState) => {
        dispatch(setFilters(newFilters));
    };

    if (error && !loading) {
        return (
            <div className="px-8 py-2">
                <div className="rounded-md border border-red-200 bg-red-50 p-4">
                    <h3 className="font-medium text-red-800">Error Loading Deposit Requests</h3>
                    <p className="mt-1 text-red-600">{error}</p>
                    <button
                        onClick={() => loadDeposits()}
                        className="mt-2 rounded bg-red-600 px-4 py-2 text-white hover:bg-red-700"
                        aria-label="Retry loading deposits"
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
                        <h1 className="text-xl font-semibold text-[#222222]">Deposit Requests</h1>
                        <button
                            onClick={handleCreateDeposit}
                            disabled={!tenantId}
                            className="h-[40px] w-[200px] gap-5 rounded-[10px] bg-[#2463eb] text-white hover:bg-[#1d4ed8] disabled:cursor-not-allowed disabled:bg-gray-400"
                            aria-label="Create new deposit"
                        >
                            + Create Deposit
                        </button>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                        <div className="w-full">
                            <Searchbar
                                triggerType="header"
                                color="#ffffff"
                                searchTerm={searchTerm}
                                onSearchChange={handleSearchChange}
                                placeholder="Search deposit approval"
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
                    <DepositRequestTable
                        tenantId={tenantId}
                        deposits={transformedDeposits.map((d) => d.originalDeposit)}
                        loading={loading}
                        currentPage={currentPage}
                        totalCount={totalCount}
                        rowsPerPage={pageSize}
                        onPageChange={handlePageChange}
                    />
                </div>
            </div>

            <DepositModal />
            <ReviewDepositModal />

            <DepositRequestFilterPanel
                isOpen={isFilterOpen}
                onOpenChange={setIsFilterOpen}
                onFiltersChange={handleFiltersChange}
                currentFilters={filters}
                tenantId={tenantId}
            />
        </div>
    );
}
