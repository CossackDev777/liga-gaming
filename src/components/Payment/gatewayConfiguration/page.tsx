'use client';

import { useState, useEffect, useCallback } from 'react';
import { ChevronDown } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import Searchbar from '@/components/Search/Search';
import {
    fetchGatewayConfigs,
    FetchGatewayConfigsParams,
} from '@/data/api/Payment/gatewayConfigTable';
import { RootState } from '@/lib/store';
import { GatewayWithConfig } from '@/types/paymentTypes';
import GatewayConfigTable from '@/components/Tables/Payment/GatewayConfigurationTable';
import {
    setLoading,
    setError,
    setGatewayConfigs,
    setPagination,
    setCurrentPage,
    setPageSize,
    setSearchTerm,
    setFilters,
    clearFilters,
    GatewayConfigFilterState,
} from '@/lib/store/slices/tableSlices/Payment/gatewayConfigTableSlice';
import { openModal } from '@/lib/store/slices/modalSlices/Payment/gatewayConfigModalSlice';
import GatewayConfigModal from '@/components/Modal/Payment/gatewayConfigModal';

const STATUS_OPTIONS = [
    { value: 'all', label: 'All Status' },
    { value: 'configured', label: 'Configured' },
    { value: 'not_configured', label: 'Not Configured' },
] as const;

const CURRENCY_OPTIONS = [
    { value: 'USD', label: 'USD' },
    { value: 'EUR', label: 'EUR' },
    { value: 'MYR', label: 'MYR' },
    { value: 'THB', label: 'THB' },
    { value: 'USDT', label: 'USDT' },
    { value: 'BTC', label: 'BTC' },
    { value: 'ETH', label: 'ETH' },
];

type StatusValue = (typeof STATUS_OPTIONS)[number]['value'];

function convertFiltersToApiParams(
    filters: GatewayConfigFilterState,
): Partial<FetchGatewayConfigsParams> {
    const params: Partial<FetchGatewayConfigsParams> = {};

    if (filters.status && filters.status !== 'all') {
        params.status = filters.status;
    }

    // API only supports single currency filter
    if (filters.currencies.length === 1) {
        params.currency = filters.currencies[0];
    }

    return params;
}

export default function GatewayConfiguration() {
    const dispatch = useDispatch();
    const { tenantId } = useSelector((state: RootState) => state.tenantConfiguration);
    const {
        gatewayConfigs,
        loading,
        error,
        currentPage,
        totalCount,
        pageSize,
        searchTerm,
        filters,
    } = useSelector((state: RootState) => state.gatewayConfig);

    const [isStatusDropdownOpen, setIsStatusDropdownOpen] = useState(false);
    const [isCurrencyDropdownOpen, setIsCurrencyDropdownOpen] = useState(false);

    const loadGatewayConfigs = useCallback(
        async (
            page = currentPage,
            search = searchTerm,
            currentPageSize = pageSize,
            currentFilters = filters,
        ) => {
            if (!tenantId) {
                dispatch(setError('No tenant ID available'));
                return;
            }

            dispatch(setLoading(true));
            dispatch(setError(null));

            try {
                const filterParams = convertFiltersToApiParams(currentFilters);

                const params: FetchGatewayConfigsParams = {
                    page,
                    page_size: currentPageSize,
                    search: search.length >= 3 ? search : undefined,
                    ...filterParams,
                };

                const data = await fetchGatewayConfigs(params);

                if (!data || !data.gateway_configs) {
                    throw new Error('Invalid response format');
                }

                let filteredConfigs = data.gateway_configs;
                const originalTotal = data.total_count ?? 0;

                // Client-side filtering for multiple currencies (API only supports single currency filter)
                // Now using currencies array instead of single currency
                if (currentFilters.currencies.length > 1) {
                    filteredConfigs = filteredConfigs.filter((config: GatewayWithConfig) => {
                        // Check if any of the gateway's currencies match the filter currencies
                        const gatewayCurrencies = config.currencies || [];
                        return currentFilters.currencies.some((filterCurrency) =>
                            gatewayCurrencies.includes(filterCurrency),
                        );
                    });
                }

                const hasClientSideFilters = currentFilters.currencies.length > 1;

                dispatch(setGatewayConfigs(filteredConfigs));

                if (hasClientSideFilters) {
                    const estimatedTotal = Math.max(filteredConfigs.length, originalTotal);
                    dispatch(
                        setPagination({
                            currentPage: data.page ?? page,
                            totalPages: Math.ceil(estimatedTotal / currentPageSize),
                            totalCount: estimatedTotal,
                        }),
                    );
                } else {
                    dispatch(
                        setPagination({
                            currentPage: data.page ?? page,
                            totalPages: data.total_pages ?? 1,
                            totalCount: originalTotal,
                        }),
                    );
                }
            } catch (err) {
                console.error('Failed to fetch gateway configurations:', err);
                dispatch(
                    setError(
                        err instanceof Error
                            ? err.message
                            : 'Failed to fetch gateway configurations',
                    ),
                );
                dispatch(setGatewayConfigs([]));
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
        [tenantId, currentPage, searchTerm, pageSize, filters, dispatch],
    );

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            if (currentPage !== 1) {
                dispatch(setCurrentPage(1));
            } else {
                loadGatewayConfigs(1, searchTerm, pageSize, filters);
            }
        }, 500);

        return () => clearTimeout(timeoutId);
    }, [searchTerm, currentPage, dispatch, loadGatewayConfigs, pageSize, filters]);

    useEffect(() => {
        loadGatewayConfigs(currentPage, searchTerm, pageSize, filters);
    }, [loadGatewayConfigs, currentPage, searchTerm, pageSize, filters]);

    const handleEditGatewayConfig = (config: GatewayWithConfig) => {
        if (!tenantId) {
            toast.error('No tenant selected');
            return;
        }

        dispatch(
            openModal({
                gatewayConfig: config,
                gatewayId: config.gateway_id,
            }),
        );
    };

    const handlePageChange = (newPage: number, newRowsPerPage: number) => {
        if (newRowsPerPage !== pageSize) {
            dispatch(setPageSize(newRowsPerPage));
        } else {
            dispatch(setCurrentPage(newPage));
        }
    };

    const handleSearchChange = (term: string) => {
        dispatch(setSearchTerm(term));
    };

    const handleStatusChange = (status: StatusValue) => {
        dispatch(
            setFilters({
                ...filters,
                status,
            }),
        );
        setIsStatusDropdownOpen(false);
    };

    const handleCurrencyToggle = (currency: string) => {
        const newCurrencies = filters.currencies.includes(currency)
            ? filters.currencies.filter((c) => c !== currency)
            : [...filters.currencies, currency];

        dispatch(
            setFilters({
                ...filters,
                currencies: newCurrencies,
            }),
        );
    };

    const getActiveFilterCount = () => {
        let count = 0;
        if (filters.status !== 'all') count++;
        if (filters.currencies.length > 0) count++;
        return count;
    };

    const handleClearAllFilters = () => {
        dispatch(clearFilters());
    };

    if (error && !loading) {
        return (
            <div className="w-full">
                <div className="px-8 py-2">
                    <div className="rounded-md border border-red-200 bg-red-50 p-4">
                        <h3 className="font-medium text-red-800">
                            Error Loading Gateway Configurations
                        </h3>
                        <p className="mt-1 text-red-600">{error}</p>
                        <button
                            onClick={() => loadGatewayConfigs(1, searchTerm, pageSize, filters)}
                            className="mt-2 rounded bg-red-600 px-4 py-2 text-white hover:bg-red-700"
                        >
                            Retry
                        </button>
                    </div>
                </div>

                <GatewayConfigModal />
            </div>
        );
    }

    return (
        <div className="w-full">
            <div className="px-8 py-2">
                <div className="mt-4 flex-shrink-0 space-y-4">
                    <div className="flex items-center justify-between">
                        <h1 className="text-xl font-semibold text-[#222222]">
                            Gateway Configuration
                        </h1>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                        <div className="w-full">
                            <Searchbar
                                triggerType="header"
                                color="#ffffff"
                                searchTerm={searchTerm}
                                onSearchChange={handleSearchChange}
                                placeholder="Search by Gateway Name or Code (supports partial match)"
                            />
                        </div>

                        <div className="flex gap-2">
                            {/* Status Dropdown */}
                            <div className="relative">
                                <button
                                    className="flex h-[45px] w-[180px] items-center justify-between gap-10 rounded-[10px] border border-[#E0E0E0] bg-white px-[13px] py-[11px] transition-colors hover:bg-gray-50"
                                    onClick={() => setIsStatusDropdownOpen(!isStatusDropdownOpen)}
                                >
                                    <span className="text-sm text-gray-700">
                                        {
                                            STATUS_OPTIONS.find(
                                                (opt) => opt.value === filters.status,
                                            )?.label
                                        }
                                    </span>
                                    <ChevronDown className="h-4 w-4 text-gray-500" />
                                </button>

                                {isStatusDropdownOpen && (
                                    <div className="absolute top-full left-0 z-50 mt-1 w-[180px] rounded-md border border-gray-200 bg-white shadow-lg">
                                        {STATUS_OPTIONS.map((option) => (
                                            <button
                                                key={option.value}
                                                className="w-full px-3 py-2 text-left text-sm first:rounded-t-md last:rounded-b-md hover:bg-gray-50"
                                                onClick={() => handleStatusChange(option.value)}
                                            >
                                                {option.label}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <div className="relative">
                                <button
                                    className="flex h-[45px] w-[180px] items-center justify-between gap-10 rounded-[10px] border border-[#E0E0E0] bg-white px-[13px] py-[11px] transition-colors hover:bg-gray-50"
                                    onClick={() =>
                                        setIsCurrencyDropdownOpen(!isCurrencyDropdownOpen)
                                    }
                                >
                                    <div className="flex flex-1 flex-wrap gap-1 overflow-hidden">
                                        {filters.currencies.length === 0 ? (
                                            <span className="text-sm text-gray-700">
                                                All Currency
                                            </span>
                                        ) : filters.currencies.length <= 2 ? (
                                            filters.currencies.map((currency) => (
                                                <span
                                                    key={currency}
                                                    className="inline-flex items-center rounded bg-[#2463EB] px-2 py-1 text-xs text-white"
                                                >
                                                    {currency}
                                                </span>
                                            ))
                                        ) : (
                                            <span className="text-sm text-gray-700">
                                                {filters.currencies.length} selected
                                            </span>
                                        )}
                                    </div>
                                    <ChevronDown className="h-4 w-4 flex-shrink-0 text-gray-500" />
                                </button>

                                {isCurrencyDropdownOpen && (
                                    <div className="absolute top-full left-0 z-50 mt-1 max-h-60 w-[180px] overflow-y-auto rounded-md border border-gray-200 bg-white shadow-lg">
                                        {CURRENCY_OPTIONS.map((option) => (
                                            <div
                                                key={option.value}
                                                className="flex cursor-pointer items-center px-3 py-2 text-sm hover:bg-gray-50"
                                                onClick={() => handleCurrencyToggle(option.value)}
                                            >
                                                <div
                                                    className={`mr-2 flex h-4 w-4 cursor-pointer items-center justify-center rounded border-2 ${
                                                        filters.currencies.includes(option.value)
                                                            ? 'border-[#2463eb] bg-[#2463eb]'
                                                            : 'border-gray-300'
                                                    }`}
                                                >
                                                    {filters.currencies.includes(option.value) && (
                                                        <svg
                                                            className="h-3 w-3 text-white"
                                                            fill="currentColor"
                                                            viewBox="0 0 20 20"
                                                        >
                                                            <path
                                                                fillRule="evenodd"
                                                                d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                                                clipRule="evenodd"
                                                            />
                                                        </svg>
                                                    )}
                                                </div>
                                                <span>{option.label}</span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {getActiveFilterCount() > 0 && (
                        <div className="flex flex-wrap gap-2">
                            <span className="text-sm text-gray-600">Active filters:</span>
                            {filters.status !== 'all' && (
                                <span className="rounded bg-blue-100 px-2 py-1 text-xs text-blue-800">
                                    Status:{' '}
                                    {
                                        STATUS_OPTIONS.find((opt) => opt.value === filters.status)
                                            ?.label
                                    }
                                </span>
                            )}
                            {filters.currencies.length > 0 && (
                                <span className="rounded bg-blue-100 px-2 py-1 text-xs text-blue-800">
                                    Currency: {filters.currencies.join(', ')}
                                </span>
                            )}
                            <button
                                onClick={handleClearAllFilters}
                                className="rounded bg-gray-100 px-2 py-1 text-xs text-gray-600 hover:bg-gray-200"
                            >
                                Clear all
                            </button>
                        </div>
                    )}
                </div>

                <div className="mt-4 flex-1">
                    <GatewayConfigTable
                        gatewayConfigs={gatewayConfigs}
                        loading={loading}
                        currentPage={currentPage}
                        totalCount={totalCount}
                        rowsPerPage={pageSize}
                        onPageChange={handlePageChange}
                        onEditGatewayConfig={handleEditGatewayConfig}
                    />
                </div>
            </div>

            <GatewayConfigModal />
        </div>
    );
}
