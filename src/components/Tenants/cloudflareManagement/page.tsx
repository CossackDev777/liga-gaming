'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useDispatch } from 'react-redux';
import { Filter } from 'lucide-react';
import Searchbar from '@/components/Search/Search';
import { openModal as openCloudflareModal } from '@/lib/store/slices/modalSlices/Tenant/cloudflareModalSlice';
import { AppDispatch } from '@/lib/store';
import CloudflareFilterPanel, {
    CloudflareFilterState,
    defaultCloudflareFilterState,
} from '@/components/Sheet/cloudflareManagement/cloudflareFilterPanel';
import { Cloudflare, handleDelete } from '@/data/api/Tenant/cloudflareManagementTable';
import CloudflareManagementTable from '@/components/Tables/Tenant/CloudflareManagementTable';
import { TENANT_API_BASE_URL } from '@/lib/config';
import Fetch from '@/lib/api';
<<<<<<< HEAD
=======
import { getTenantId } from '@/utils/authStorage';
>>>>>>> f8310febede7bbc14f2fae096ddc740a8afb8d58

export default function CloudflareManagementPage() {
    const tenantId = getTenantId();

    const dispatch = useDispatch<AppDispatch>();
    const [searchTerm, setSearchTerm] = useState<string>('');
    const [filters, setFilters] = useState<CloudflareFilterState>(defaultCloudflareFilterState);
    const [isFilterOpen, setIsFilterOpen] = useState<boolean>(false);
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [pageSize, setPageSize] = useState<number>(10);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [, setTotalPages] = useState<number>(1);
    const [totalCount, setTotalCount] = useState<number>(0);
    const [cloudflares, setCloudflares] = useState<Cloudflare[]>([]);

    const handlePageChange = (newPage: number, newPageSize: number) => {
        if (newPageSize !== pageSize) {
            setPageSize(newPageSize);
            setCurrentPage(1);
        } else {
            setCurrentPage(newPage);
        }
    };

    const fetchCloudflareData = useCallback(
        async ({ page = 1, pageSize = 10, search = '' }) => {
            setLoading(true);
            setError(null);

            try {
                const query = new URLSearchParams({
                    page: String(page),
                    page_size: String(pageSize),
                });

                if (search) query.append('search', search);

                const selectedStatus = Object.entries(filters.status || {})
                    .filter(([, checked]) => checked)
                    .map(([status]) => String(status).toUpperCase());

                if (selectedStatus.length > 0) {
                    query.append('status', selectedStatus.join(','));
                }

                const selectedPermissions = Object.entries(filters.permissions_valid || {})
                    .filter(([, checked]) => checked)
                    .map(([perm]) => String(perm).toUpperCase());
                if (selectedPermissions.length > 0) {
                    query.append('permissions_valid', selectedPermissions.join(','));
                }

                const url = `${TENANT_API_BASE_URL}/tenants/${tenantId}/cloudflare/accounts?${query.toString()}`;

                const data = await Fetch.get<{
<<<<<<< HEAD
                    items: Cloudflare[];
=======
                    accounts: Cloudflare[];
>>>>>>> f8310febede7bbc14f2fae096ddc740a8afb8d58
                    page: number;
                    total_pages: number;
                    total_count: number;
                }>(url, {
                    credentials: 'include',
                });
<<<<<<< HEAD

                setCloudflares(data.items ?? []);
=======
                setCloudflares(data.accounts ?? []);
>>>>>>> f8310febede7bbc14f2fae096ddc740a8afb8d58
                setCurrentPage(data.page ?? page);
                setTotalPages(data.total_pages ?? 1);
                setTotalCount(data.total_count ?? 0);
            } catch (err) {
                console.error('Error fetching cloudflares:', err);
                setError(err instanceof Error ? err.message : 'Failed to fetch cloudflares');
            } finally {
                setLoading(false);
            }
        },
        [filters, tenantId],
    );

    const handleAccountDelete = async (deletingAccountId: string): Promise<boolean> => {
        try {
            const success = await handleDelete(deletingAccountId, tenantId ?? '');
            if (!success) throw new Error('Failed to delete cloudflare data');
            fetchCloudflareData({
                page: currentPage,
                pageSize,
                search: searchTerm,
            });
            return true;
        } catch (err) {
            console.error('Error deleting cloudflare:', err);
            return false;
        }
    };

    useEffect(() => {
        setSearchTerm(filters.searchTerm || '');
        fetchCloudflareData({
            page: currentPage,
            pageSize,
            search: filters.searchTerm || '',
        });
    }, [currentPage, pageSize, filters, fetchCloudflareData]);

    const handleSearchChange = (value: string) => {
        setSearchTerm(value);
        setFilters(
            (prev) =>
                ({
                    ...prev,
                    searchTerm: value,
                }) as CloudflareFilterState,
        );
    };

    if (error) {
        return (
            <div className="px-8 py-2">
                <div className="rounded-md border border-red-200 bg-red-50 p-4">
                    <h3 className="font-medium text-red-800">Error Loading Users</h3>
                    <p className="mt-1 text-red-600">{error}</p>
                    <button
                        onClick={() =>
                            fetchCloudflareData({ page: 1, pageSize, search: searchTerm })
                        }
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
                        <h1 className="text-xl font-semibold text-[#222222]">
                            Cloudflare Management
                        </h1>
                        <button
                            onClick={() => dispatch(openCloudflareModal())}
                            className="h-[40px] w-[244px] gap-5 rounded-[10px] bg-[#2463eb] text-white hover:bg-[#1d4ed8]"
                        >
                            + Add New Cloudflare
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

                <CloudflareFilterPanel
                    isOpen={isFilterOpen}
                    onOpenChange={setIsFilterOpen}
                    currentFilters={filters}
                    onFiltersChange={(updatedFilters) => {
                        setFilters(updatedFilters);
                        setCurrentPage(1);
                    }}
                />

                <div className="mt-4">
                    <CloudflareManagementTable
                        cloudflares={cloudflares}
                        loading={loading}
                        currentPage={currentPage}
                        totalCount={totalCount}
                        rowsPerPage={pageSize}
                        onPageChange={handlePageChange}
                        onAccountDelete={handleAccountDelete}
                    />
                </div>
            </div>
        </div>
    );
}
