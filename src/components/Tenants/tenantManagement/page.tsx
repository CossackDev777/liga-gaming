'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useDispatch } from 'react-redux';
import { Filter } from 'lucide-react';
import TenantManagementTable from '@/components/Tables/Tenant/TenantManagementTable';
import Searchbar from '@/components/Search/Search';
import TenantFilterPanel, {
    TenantFilterState,
    defaultTenantFilterState,
} from '@/components/Sheet/tenantManagement/tenantFilterPanel';
import { openModal as openTenantModal } from '@/lib/store/slices/modalSlices/Tenant/tenantModalSlice';
import { AppDispatch } from '@/lib/store';
import { TenantFullInfoType } from '@/types/tenantTypes';
import TenantSettingsPage from './components/TenantSettingsPage';
import { setTenantManagementTable } from '@/lib/store/slices/tableSlices/Tenant/tenantManagementTableSlice';
import { TENANT_API_BASE_URL } from '@/lib/config';
import { getAccessToken, getTenantId } from '@/utils/authStorage';
<<<<<<< HEAD
import { randomUUID } from 'crypto';
=======
>>>>>>> f8310febede7bbc14f2fae096ddc740a8afb8d58

export default function TenantManagementPage() {
    const dispatch = useDispatch<AppDispatch>();

    const [searchTerm, setSearchTerm] = useState('');
    const [filters, setFilters] = useState<TenantFilterState>(defaultTenantFilterState);
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalCount, setTotalCount] = useState(0);
    const [pageSize, setPageSize] = useState(10);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [, setTotalPages] = useState(1);
    const [showTenantSettings, setShowTenantSettings] = useState<boolean>(false);
    const [selectedTenantForSettings, setSelectedTenantForSettings] =
        useState<TenantFullInfoType | null>(null);

    const handlePageChange = (newPage: number, newPageSize: number) => {
        if (newPageSize !== pageSize) {
            setPageSize(newPageSize);
            setCurrentPage(1);
        } else {
            setCurrentPage(newPage);
        }
    };

    const handleBackFromSettings = () => {
        setShowTenantSettings(false);
        setSelectedTenantForSettings(null);
    };

    const handleTenantSettings = (tenant: TenantFullInfoType) => {
        setSelectedTenantForSettings(tenant);
        setShowTenantSettings(true);
    };

    const fetchTenantData = useCallback(
        async ({
            page = 1,
            pageSize = 10,
            search = '',
        }: {
            page?: number;
            pageSize?: number;
            search?: string;
        }) => {
            setLoading(true);
            setError(null);
            try {
                const query = new URLSearchParams({
                    page: String(page),
                    page_size: String(pageSize),
                });

                if (search) query.append('search', search);

                const selectedStatuses = Object.entries(filters.status)
                    .filter(([, checked]) => checked)
                    .map(([status]) => status.toUpperCase());

                if (selectedStatuses.length > 0) {
                    query.append('status', selectedStatuses.join(','));
                }

                const tenantId = getTenantId();

                const res = await fetch(`${TENANT_API_BASE_URL}/tenants?${query.toString()}`, {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: 'Bearer ' + getAccessToken(),
                        ...(tenantId && { 'x-tenant-id': tenantId }),
<<<<<<< HEAD
                        'x-request-id': randomUUID(),
=======
                        'x-request-id': crypto.randomUUID(),
>>>>>>> f8310febede7bbc14f2fae096ddc740a8afb8d58
                    },
                    credentials: 'include',
                });

                if (!res.ok) throw new Error('Failed to fetch tenant data');

                const data = await res.json();
                dispatch(setTenantManagementTable(data.tenants));
                setCurrentPage(data.page);
                setTotalPages(data.total_pages);
                setTotalCount(data.total_count);
            } catch (err) {
                console.error('Error fetching tenants:', err);
                // setError(err instanceof Error ? err.message : 'Failed to fetch tenants');
            } finally {
                setLoading(false);
            }
        },
        [dispatch, filters],
    );

    useEffect(() => {
        setSearchTerm(filters.searchTerm || '');
        fetchTenantData({
            page: currentPage,
            pageSize,
            search: filters.searchTerm,
        });
    }, [currentPage, filters, pageSize, fetchTenantData]);

    const handleSearchChange = (value: string) => {
        setSearchTerm(value);
        setFilters((prevFilters) => ({
            ...prevFilters,
            searchTerm: value,
        }));
    };

    if (showTenantSettings && selectedTenantForSettings) {
        return (
            <div className="w-full px-8 py-6">
                <TenantSettingsPage
                    tenant={selectedTenantForSettings}
                    onBack={handleBackFromSettings}
                />
            </div>
        );
    }

    if (error) {
        return (
            <div className="px-8 py-2">
                <div className="rounded-md border border-red-200 bg-red-50 p-4">
                    <h3 className="font-medium text-red-800">Error Loading Tenants</h3>
                    <p className="mt-1 text-red-600">{error}</p>
                    <button
                        onClick={() => fetchTenantData({ page: 1, pageSize, search: searchTerm })}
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
                <div className="mt-4 space-y-4">
                    <div className="flex items-center justify-between">
                        <h1 className="text-xl font-semibold text-[#222222]">Tenant Management</h1>
                        <button
                            onClick={() => dispatch(openTenantModal())}
                            className="h-[40px] w-[244px] cursor-pointer gap-5 rounded-[10px] bg-[#2463eb] text-white hover:bg-[#1d4ed8]"
                        >
                            + Add Sub Tenant
                        </button>
                    </div>

                    <div className="mt-4">
                        <div className="flex items-center justify-between gap-3">
                            <div className="w-full">
                                <Searchbar
                                    triggerType="header"
                                    color="#ffffff"
                                    searchTerm={searchTerm}
                                    onSearchChange={handleSearchChange}
                                />
                            </div>
                            <button
                                className="flex h-[35px] w-[110px] cursor-pointer items-center justify-center rounded-md bg-[#eeeeee] hover:bg-gray-50"
                                onClick={() => setIsFilterOpen(true)}
                            >
                                <Filter className="h-4 w-4" />
                                <span className="pl-2">Filter</span>
                            </button>
                        </div>
                    </div>
                </div>

                <TenantFilterPanel
                    isOpen={isFilterOpen}
                    onOpenChange={setIsFilterOpen}
                    currentFilters={filters}
                    onFiltersChange={(updatedFilters) => {
                        setFilters(updatedFilters);
                        setCurrentPage(1);
                    }}
                />

                <div className="mt-4">
                    <TenantManagementTable
                        loading={loading}
                        currentPage={currentPage}
                        totalCount={totalCount}
                        rowsPerPage={pageSize}
                        onPageChange={handlePageChange}
                        onTenantSettings={handleTenantSettings}
                    />
                </div>
            </div>
        </div>
    );
}
