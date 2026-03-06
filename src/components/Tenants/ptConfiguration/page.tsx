'use client';

import React, { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { useTranslations } from 'next-intl';
import { Filter } from 'lucide-react';
import PtManagementTable from '@/components/Tables/Tenant/PtManagementTable';
import Searchbar from '@/components/Search/Search';
import PtFilterPanel, {
    PtFilterState,
    defaultPtFilterState,
} from '@/components/Sheet/ptManagement/ptFilterPanel';
import {
    openModal as openPtTemplate,
    setIsAdd,
} from '@/lib/store/slices/modalSlices/Tenant/ptTemplateManagementModalSlice';
import { AppDispatch } from '@/lib/store';
import { setPtManagementTable } from '@/lib/store/slices/tableSlices/Tenant/ptManagementTableSlice';
import { fetchPtTemplateData } from '@/data/api/Tenant/ptManagementTable';
import { getTenantId } from '@/utils/authStorage';
export default function PtManagementPage() {
    const dispatch = useDispatch<AppDispatch>();
    const t = useTranslations('ptManagement');
    const [searchTerm, setSearchTerm] = useState('');
    const [filters, setFilters] = useState<PtFilterState>(defaultPtFilterState);
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalCount, setTotalCount] = useState(0);
    const [pageSize, setPageSize] = useState(10);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [, setTotalPages] = useState(1);
    const [tenantId, setTenantId] = useState<string | null>(null);
    const [tenantChecked, setTenantChecked] = useState(false);

    useEffect(() => {
        setTenantId(getTenantId());
        setTenantChecked(true);
    }, []);
    const handlePageChange = (newPage: number, newPageSize: number) => {
        if (newPageSize !== pageSize) {
            setPageSize(newPageSize);
            setCurrentPage(1);
        } else {
            setCurrentPage(newPage);
        }
    };

    useEffect(() => {
        if (!tenantId) return;

        setSearchTerm(filters.searchTerm || '');

        const loadData = async () => {
            setLoading(true);
            setError(null);
            try {
                const data = await fetchPtTemplateData({
                    tenantId,
                    page: currentPage,
                    pageSize,
                    search: filters.searchTerm,
                });

                dispatch(setPtManagementTable(data.ptTemplates));
                setCurrentPage(data.page);
                setTotalPages(data.total_pages);
                setTotalCount(data.total_count);
            } catch (err) {
                console.error('Error fetching users:', err);
                setError(err instanceof Error ? err.message : 'Failed to fetch users');
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, [tenantId, currentPage, filters, pageSize, dispatch]);

    const handleSearchChange = (value: string) => {
        setSearchTerm(value);
        setFilters((prevFilters) => ({
            ...prevFilters,
            searchTerm: value,
        }));
    };

    if (error) {
        return (
            <div className="px-8 py-2">
                <div className="rounded-md border border-red-200 bg-red-50 p-4">
                    <h3 className="font-medium text-red-800">Error Loading Users</h3>
                    <p className="mt-1 text-red-600">{error}</p>
                    <button
                        onClick={() => {
                            if (!tenantId) return;
                            fetchPtTemplateData({
                                tenantId,
                                page: 1,
                                pageSize,
                                search: searchTerm,
                            });
                        }}
                        className="mt-2 rounded bg-red-600 px-4 py-2 text-white hover:bg-red-700"
                    >
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    const openPtTemplateAddModal = () => {
        dispatch(setIsAdd(true));
        dispatch(openPtTemplate());
    };
    if (!tenantChecked) {
        return null;
    }

    if (!tenantId) {
        return (
            <div className="px-8 py-4">
                <div className="rounded-md border border-red-200 bg-red-50 p-4">
                    <h3 className="font-medium text-red-800">Tenant not found</h3>
                    <p className="mt-1 text-red-600">Please refresh the page or log in again.</p>
                </div>
            </div>
        );
    }
    return (
        <div className="w-full">
            <div className="px-8 py-2">
                <div className="mt-4 space-y-4">
                    <div className="flex items-center justify-between">
                        <h1 className="text-xl font-semibold text-[#222222]">{t('title')}</h1>
                        <button
                            onClick={() => openPtTemplateAddModal()}
                            className="h-[40px] w-[244px] cursor-pointer gap-5 rounded-[10px] bg-[#2463eb] text-white hover:bg-[#1d4ed8]"
                        >
                            {t('addButtonTitle')}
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
                                    placeholder="Search tenants"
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

                <PtFilterPanel
                    isOpen={isFilterOpen}
                    onOpenChange={setIsFilterOpen}
                    currentFilters={filters}
                    onFiltersChange={(updatedFilters) => {
                        setFilters(updatedFilters);
                        setCurrentPage(1);
                    }}
                />
                <div className="mt-4">
                    <PtManagementTable
                        loading={loading}
                        currentPage={currentPage}
                        totalCount={totalCount}
                        rowsPerPage={pageSize}
                        onPageChange={handlePageChange}
                    />
                </div>
            </div>
        </div>
    );
}
