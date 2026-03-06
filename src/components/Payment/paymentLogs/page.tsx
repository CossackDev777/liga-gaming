'use client';

import { useState, useEffect, useCallback } from 'react';
import { Filter } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import Searchbar from '@/components/Search/Search';
import { RootState } from '@/lib/store';
import PaymentLogsTable from '@/components/Tables/Payment/PaymentLogsTable';
import RemarkModal from '@/components/Modal/Payment/paymentLogsModal';
import PaymentLogsFilterPanel, {
    PaymentLogsFilterState as FilterPanelState,
} from '@/components/Sheet/payment/paymentLogsFilterPanel';
import {
    setLoading,
    setError,
    setLogs,
    setPagination,
    setCurrentPage,
    setPageSize,
    setSearchTerm,
    setFilters,
    clearFilters,
    PaymentLogsFilterState,
} from '@/lib/store/slices/tableSlices/Payment/paymentLogsTableSlice';
import { fetchPaymentLogs, FetchPaymentLogsParams } from '@/data/api/Payment/paymentLogsTable';

function convertFiltersToApiParams(
    filters: PaymentLogsFilterState,
): Partial<FetchPaymentLogsParams> {
    const params: Partial<FetchPaymentLogsParams> = {};

    if (filters.action_type) {
        params.action_type = filters.action_type;
    }

    if (filters.resource_type) {
        params.resource_type = filters.resource_type;
    }

    if (filters.user_id) {
        params.user_id = filters.user_id;
    }

    if (filters.date_from) {
        params.date_from = filters.date_from;
    }

    if (filters.date_to) {
        params.date_to = filters.date_to;
    }

    if (filters.ip_address) {
        params.ip_address = filters.ip_address;
    }

    return params;
}

function convertFilterPanelToRedux(filterPanelState: FilterPanelState): PaymentLogsFilterState {
    return {
        searchTerm: filterPanelState.searchTerm,
        action_type: filterPanelState.action_type,
        resource_type: filterPanelState.resource_type,
        date_from: filterPanelState.date_from
            ? Math.floor(filterPanelState.date_from.getTime() / 1000)
            : undefined,
        date_to: filterPanelState.date_to
            ? Math.floor(filterPanelState.date_to.getTime() / 1000)
            : undefined,
    };
}

function convertReduxToFilterPanel(reduxState: PaymentLogsFilterState): FilterPanelState {
    return {
        searchTerm: reduxState.searchTerm,
        action_type: reduxState.action_type,
        resource_type: reduxState.resource_type,
        date_from: reduxState.date_from ? new Date(reduxState.date_from * 1000) : undefined,
        date_to: reduxState.date_to ? new Date(reduxState.date_to * 1000) : undefined,
    };
}

function hasActiveFilters(filters: PaymentLogsFilterState): boolean {
    return (
        filters.searchTerm.length > 0 ||
        filters.action_type !== undefined ||
        filters.resource_type !== undefined ||
        filters.user_id !== undefined ||
        filters.date_from !== undefined ||
        filters.date_to !== undefined ||
        filters.ip_address !== undefined
    );
}

function getActiveFilterDescriptions(filters: PaymentLogsFilterState): string[] {
    const descriptions: string[] = [];

    if (filters.action_type) {
        const label = filters.action_type
            .replace(/_/g, ' ')
            .toLowerCase()
            .replace(/\b\w/g, (l: string) => l.toUpperCase());
        descriptions.push(`Action: ${label}`);
    }

    if (filters.resource_type) {
        const label = filters.resource_type
            .replace(/_/g, ' ')
            .toLowerCase()
            .replace(/\b\w/g, (l: string) => l.toUpperCase());
        descriptions.push(`Resource: ${label}`);
    }

    if (filters.user_id) {
        descriptions.push(`User: ${filters.user_id}`);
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

    if (filters.ip_address) {
        descriptions.push(`IP: ${filters.ip_address}`);
    }

    return descriptions;
}

export default function PaymentLogs() {
    const dispatch = useDispatch();
    const { tenantId } = useSelector((state: RootState) => state.tenantConfiguration);
    const { logs, loading, error, currentPage, totalCount, pageSize, searchTerm, filters } =
        useSelector((state: RootState) => state.paymentLogs);

    const [isFilterOpen, setIsFilterOpen] = useState(false);

    const loadPaymentLogs = useCallback(async () => {
        if (!tenantId) {
            dispatch(setError('No tenant ID available'));
            return;
        }

        dispatch(setLoading(true));
        dispatch(setError(null));

        try {
            const filterParams = convertFiltersToApiParams(filters);

            const params: FetchPaymentLogsParams = {
                tenantId,
                page: currentPage,
                page_size: pageSize,
                sort_by: 'occurred_at',
                sort_order: 'desc',
                ...filterParams,
            };

            const data = await fetchPaymentLogs(params);

            if (!data || !data.auditLogs) {
                throw new Error('Invalid response format');
            }

            dispatch(setLogs(data.auditLogs));
            dispatch(
                setPagination({
                    currentPage: data.page ?? currentPage,
                    totalPages: data.total_pages ?? 1,
                    totalCount: data.total_count ?? 0,
                }),
            );
        } catch (err) {
            console.error('Failed to fetch payment logs:', err);
            dispatch(setError(err instanceof Error ? err.message : 'Failed to fetch payment logs'));
            dispatch(setLogs([]));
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
    }, [tenantId, dispatch, currentPage, pageSize, filters]);

    useEffect(() => {
        loadPaymentLogs();
    }, [loadPaymentLogs]);

    const transformedLogs = logs
        .filter((log) => log && log.audit_id)
        .map((log) => ({
            id: log.audit_id,
            logId: log.audit_id.split('-')[1]?.substring(0, 6) || '100012',
            operatorName: log.username,
            occurredAt: log.occurred_at,
            actionType: log.action_type,
            before: log.before,
            after: log.after,
            adminRemark: log.admin_remark,
            ipAddress: log.ip_address,
            deviceName: log.device_name,
            deviceId: log.device_id,
            browserFingerprint: log.browser_fingerprint,
            originalLog: log,
        }));

    const filteredLogs =
        searchTerm.length >= 2
            ? transformedLogs.filter((log) => {
                  const search = searchTerm.toLowerCase();
                  return (
                      log.logId.toLowerCase().includes(search) ||
                      log.operatorName?.toLowerCase().includes(search) ||
                      log.actionType?.toLowerCase().includes(search) ||
                      log.adminRemark?.toLowerCase().includes(search) ||
                      log.ipAddress?.includes(search) ||
                      log.deviceName?.toLowerCase().includes(search)
                  );
              })
            : transformedLogs;

    const handlePageChange = (newPage: number, newRowsPerPage: number) => {
        if (newRowsPerPage !== pageSize) {
            dispatch(setPageSize(newRowsPerPage));
        } else {
            dispatch(setCurrentPage(newPage));
        }
    };

    const handleFilterPanelChange = (filterPanelState: FilterPanelState) => {
        const reduxFilters = convertFilterPanelToRedux(filterPanelState);
        dispatch(setFilters(reduxFilters));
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
                    <h3 className="font-medium text-red-800">Error Loading Payment Logs</h3>
                    <p className="mt-1 text-red-600">{error}</p>
                    <button
                        onClick={() => loadPaymentLogs()}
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
                        <h1 className="text-xl font-semibold text-[#222222]">Payment Logs</h1>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                        <div className="w-full">
                            <Searchbar
                                triggerType="header"
                                color="#ffffff"
                                searchTerm={searchTerm}
                                onSearchChange={handleSearchChange}
                                placeholder="Search logs (Log ID, operator name, action, IP, etc.)"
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
                    <PaymentLogsTable
                        tenantId={tenantId}
                        logs={filteredLogs.map((log) => log.originalLog)}
                        loading={loading}
                        currentPage={currentPage}
                        totalCount={totalCount}
                        rowsPerPage={pageSize}
                        onPageChange={handlePageChange}
                    />
                </div>

                <RemarkModal />

                <PaymentLogsFilterPanel
                    isOpen={isFilterOpen}
                    onOpenChange={setIsFilterOpen}
                    currentFilters={convertReduxToFilterPanel(filters)}
                    onFiltersChange={handleFilterPanelChange}
                    tenantId={tenantId}
                />
            </div>
        </div>
    );
}
