'use client';

import { useState, useEffect, useCallback } from 'react';
import { Filter } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import Searchbar from '@/components/Search/Search';
import { fetchGateways } from '@/data/api/Payment/gatewayManagementTable';
import { FetchGatewaysParams, PaymentGateway } from '@/types/paymentTypes';
import { RootState } from '@/lib/store';
import GatewayTable from '@/components/Tables/Payment/GatewayManagementTable';
import {
    setLoading,
    setError,
    setGateways,
    setPagination,
    setCurrentPage,
    setPageSize,
    setSearchTerm,
    setFilters,
    clearFilters,
} from '@/lib/store/slices/tableSlices/Payment/gatewayManagementTableSlice';

import GatewayFilterPanel, {
    GatewayFilterState,
} from '@/components/Sheet/payment/gatewayFilterPanel';
import { openModal as openGatewayModal } from '@/lib/store/slices/modalSlices/Payment/gatewayModalSlice';
import GatewayModal from '@/components/Modal/Payment/gatewayModal';

function convertFiltersToApiParams(filters: GatewayFilterState): Partial<FetchGatewaysParams> {
    const params: Partial<FetchGatewaysParams> = {};

    if (filters.selectedProvider) {
        params.provider = filters.selectedProvider;
    }

    if (filters.selectedCurrency) {
        params.currency = filters.selectedCurrency;
    }

    if (filters.selectedStatus) {
        params.status = filters.selectedStatus as 'active' | 'inactive' | 'maintenance';
    }

    const activeTypes = Object.entries(filters.types)
        .filter(([, isSelected]) => isSelected)
        .map(([type]) => type as 'fiat' | 'crypto');
    if (activeTypes.length === 1) {
        params.type = activeTypes[0];
    }

    return params;
}

function hasActiveFilters(filters: GatewayFilterState): boolean {
    return (
        filters.searchTerm.length > 0 ||
        filters.selectedProvider !== undefined ||
        filters.selectedCurrency !== undefined ||
        filters.selectedStatus !== undefined ||
        Object.values(filters.types).some(Boolean)
    );
}

function getActiveFilterDescriptions(filters: GatewayFilterState): string[] {
    const descriptions: string[] = [];

    if (filters.selectedProvider) {
        descriptions.push(`Provider: ${filters.selectedProvider}`);
    }

    if (filters.selectedCurrency) {
        descriptions.push(`Currency: ${filters.selectedCurrency}`);
    }

    if (filters.selectedStatus) {
        descriptions.push(`Status: ${filters.selectedStatus}`);
    }

    const activeTypes = Object.entries(filters.types)
        .filter(([, isSelected]) => isSelected)
        .map(([type]) => type);
    if (activeTypes.length > 0) {
        descriptions.push(`Type: ${activeTypes.join(', ')}`);
    }

    return descriptions;
}

export default function GatewayManagement() {
    const dispatch = useDispatch();
    const { tenantId } = useSelector((state: RootState) => state.tenantConfiguration);
    const { gateways, loading, error, currentPage, totalCount, pageSize, searchTerm, filters } =
        useSelector((state: RootState) => state.gateway);

    const [isFilterOpen, setIsFilterOpen] = useState(false);

    const loadGateways = useCallback(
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

                const params: FetchGatewaysParams = {
                    page,
                    page_size: currentPageSize,
                    search: search.length >= 3 ? search : undefined,
                    ...filterParams,
                };

                const data = await fetchGateways(params);

                if (!data || !data.gateways) {
                    throw new Error('Invalid response format');
                }

                let filteredGateways = data.gateways;

                // Client-side filtering for multiple types (API only supports single type filter)
                const activeTypes = Object.entries(currentFilters.types)
                    .filter(([, isSelected]) => isSelected)
                    .map(([type]) => type);
                if (activeTypes.length > 1) {
                    filteredGateways = filteredGateways.filter((gateway: PaymentGateway) =>
                        activeTypes.includes(gateway.type),
                    );
                }

                dispatch(setGateways(filteredGateways));
                dispatch(
                    setPagination({
                        currentPage: data.page ?? page,
                        totalPages: data.total_pages ?? 1,
                        totalCount: data.total_count ?? 0,
                    }),
                );
            } catch (err) {
                console.error('Failed to fetch gateways:', err);
                dispatch(setError(err instanceof Error ? err.message : 'Failed to fetch gateways'));
                dispatch(setGateways([]));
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
                loadGateways(1, searchTerm, pageSize, filters);
            }
        }, 500);

        return () => clearTimeout(timeoutId);
    }, [searchTerm, dispatch, loadGateways, pageSize, filters, currentPage]);

    useEffect(() => {
        loadGateways(currentPage, searchTerm, pageSize, filters);
    }, [loadGateways, currentPage, searchTerm, pageSize, filters]);

    const handleCreateGateway = () => {
        if (!tenantId) {
            toast.error('No tenant selected');
            return;
        }

        dispatch(
            openGatewayModal({
                mode: 'add',
                tenantId: tenantId,
            }),
        );
    };

    const handleEditGateway = (gateway: PaymentGateway) => {
        if (!tenantId) {
            toast.error('No tenant selected');
            return;
        }

        dispatch(
            openGatewayModal({
                mode: 'edit',
                gatewayData: gateway,
                gatewayId: gateway.gateway_id,
                tenantId: tenantId,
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

    const handleFiltersChange = (newFilters: GatewayFilterState) => {
        dispatch(setFilters(newFilters));
    };

    const handleClearAllFilters = () => {
        dispatch(clearFilters());
    };

    const handleSearchChange = (term: string) => {
        dispatch(setSearchTerm(term));
    };

    const handleFilterClick = () => {
        setIsFilterOpen(true);
    };

    if (error && !loading) {
        return (
            <div className="px-8 py-2">
                <div className="rounded-md border border-red-200 bg-red-50 p-4">
                    <h3 className="font-medium text-red-800">Error Loading Gateways</h3>
                    <p className="mt-1 text-red-600">{error}</p>
                    <button
                        onClick={() => loadGateways(1, searchTerm, pageSize, filters)}
                        className="mt-2 rounded bg-red-600 px-4 py-2 text-white hover:bg-red-700"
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
                        <h1 className="text-xl font-semibold text-[#222222]">Gateway Management</h1>
                        <button
                            onClick={handleCreateGateway}
                            disabled={!tenantId}
                            className="h-[40px] w-[244px] gap-5 rounded-[10px] bg-[#2463eb] text-white hover:bg-[#1d4ed8] disabled:cursor-not-allowed disabled:bg-gray-400"
                        >
                            + New Payment Gateway
                        </button>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                        <div className="w-full">
                            <Searchbar
                                triggerType="header"
                                color="#ffffff"
                                searchTerm={searchTerm}
                                onSearchChange={handleSearchChange}
                                placeholder="Search by name and code"
                            />
                        </div>
                        <div className="flex gap-2">
                            <button
                                className="flex h-[45px] items-center justify-center gap-[10px] rounded-[10px] border border-[#E0E0E0] bg-[#EEE] px-5 transition-colors hover:bg-gray-200"
                                onClick={handleFilterClick}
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
                            >
                                Clear all
                            </button>
                        </div>
                    )}
                </div>

                <div className="mt-4 flex-1">
                    <GatewayTable
                        gateways={gateways}
                        loading={loading}
                        currentPage={currentPage}
                        totalCount={totalCount}
                        rowsPerPage={pageSize}
                        onPageChange={handlePageChange}
                        onEditGateway={handleEditGateway}
                    />
                </div>

                <GatewayFilterPanel
                    isOpen={isFilterOpen}
                    onOpenChange={setIsFilterOpen}
                    currentFilters={filters}
                    onFiltersChange={handleFiltersChange}
                />

                <GatewayModal />
            </div>
        </div>
    );
}
