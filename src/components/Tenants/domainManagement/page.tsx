'use client';

import React, { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { Filter } from 'lucide-react';
import DomainManagementTable from '@/components/Tables/Tenant/DomainManagementTable';
import Searchbar from '@/components/Search/Search';
import {
    openModal as openDomainModal,
    setMode,
} from '@/lib/store/slices/modalSlices/Tenant/domainModalSlice';
import { AppDispatch } from '@/lib/store';
import { fetchDomainData } from '@/data/api/Tenant/domainManagementTable';
import DomainFilterPanel, {
    DomainFilterState,
    defaultDomainFilterState,
} from '@/components/Sheet/domainManagement/domainFilterPanel';
import { setDomainManagementTable } from '@/lib/store/slices/tableSlices/Tenant/domainManagementTableSlice';
import { getTenantId } from '@/utils/authStorage';

export default function DomainManagementPage() {
    const dispatch = useDispatch<AppDispatch>();
    const [searchTerm, setSearchTerm] = useState('');
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [, setTotalPages] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [totalCount, setTotalCount] = useState(0);
    const [currentPage, setCurrentPage] = useState(1);
    const [filters, setFilters] = useState<DomainFilterState>(defaultDomainFilterState);
    const [loading, setLoading] = useState(true);
    const tenantId = getTenantId() ?? '';

    const handlePageChange = (newPage: number, newPageSize: number) => {
        if (newPageSize !== rowsPerPage) {
            setRowsPerPage(newPageSize);
            setCurrentPage(1);
        } else {
            setCurrentPage(newPage);
        }
    };

    useEffect(() => {
        setSearchTerm(filters.searchTerm || '');
        fetchDomainData({
            tenantId,
            page: currentPage,
            pageSize: rowsPerPage,
            search: filters.searchTerm,
            filters,
        })
            .then((data) => {
                dispatch(setDomainManagementTable(data.items));
                setTotalPages(data.totalPages);
                setTotalCount(data.total_count);
                setCurrentPage(data.currentPage);
            })
            .finally(() => setLoading(false));
    }, [currentPage, rowsPerPage, filters, dispatch]);

    const handleSearchChange = (value: string) => {
        setSearchTerm(value);
        setFilters((prevFilters) => ({
            ...prevFilters,
            searchTerm: value,
        }));
    };

    return (
        <div className="w-full">
            <div className="px-8 py-2">
                <div className="mt-4 space-y-4">
                    <div className="flex items-center justify-between">
                        <h1 className="text-xl font-semibold text-[#222222]">Domain Management</h1>
                        <button
                            onClick={() =>
                                dispatch(() => {
                                    dispatch(setMode('add'));
                                    dispatch(openDomainModal());
                                })
                            }
                            className="h-[40px] w-[244px] gap-5 rounded-[10px] bg-[#2463eb] text-white hover:bg-[#1d4ed8]"
                        >
                            + Add New Domain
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
                <DomainFilterPanel
                    isOpen={isFilterOpen}
                    onOpenChange={setIsFilterOpen}
                    currentFilters={filters}
                    onFiltersChange={(updatedFilters) => {
                        setFilters(updatedFilters);
                        setCurrentPage(1);
                    }}
                />
                <div className="mt-4">
                    <DomainManagementTable
                        tenantId={tenantId}
                        loading={loading}
                        currentPage={currentPage}
                        totalCount={totalCount}
                        rowsPerPage={rowsPerPage}
                        onPageChange={handlePageChange}
                    />
                </div>
            </div>
        </div>
    );
}
