'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useDispatch } from 'react-redux';
import { useTranslations } from 'next-intl';
import { Filter } from 'lucide-react';
import ThemeManagementTable from '@/components/Tables/Tenant/ThemeManagementTable';
import Searchbar from '@/components/Search/Search';
import ThemeFilterPanel, {
    ThemeFilterState,
    defaultThemeFilterState,
} from '@/components/Sheet/themeManagement/themeFilterPanel';
import { openModal as openThemeModal } from '@/lib/store/slices/modalSlices/Tenant/themeModalSlice';
import { AppDispatch } from '@/lib/store';
import { ThemeFullInfoType, Theme } from '@/types/themeTypes';
import ThemeEditPage from './components/ThemeEditPage';
import { setThemeManagementTable } from '@/lib/store/slices/tableSlices/Tenant/themeManagementTableSlice';
import { TENANT_API_BASE_URL } from '@/lib/config';
import Fetch from '@/lib/api';

export default function ThemeManagementPage() {
    const dispatch = useDispatch<AppDispatch>();
    const t = useTranslations('themeManagement');

    const [searchTerm, setSearchTerm] = useState('');
    const [filters, setFilters] = useState<ThemeFilterState>(defaultThemeFilterState);
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalCount, setTotalCount] = useState(0);
    const [pageSize, setPageSize] = useState(10);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [, setTotalPages] = useState(1);
    const [showThemeEdit, setShowThemeEdit] = useState<boolean>(false);
    const [selectedThemeForEdit, setSelectedThemeForEdit] = useState<ThemeFullInfoType | null>(
        null,
    );

    const handlePageChange = (newPage: number, newPageSize: number) => {
        if (newPageSize !== pageSize) {
            setPageSize(newPageSize);
            setCurrentPage(1);
        } else {
            setCurrentPage(newPage);
        }
    };

    const fetchThemeData = useCallback(
        async ({ page = 1, pageSize = 10, search = '' }) => {
            setLoading(true);
            setError(null);
            try {
                const query = new URLSearchParams({
                    page: String(page),
                    page_size: String(pageSize),
                });

                if (search) query.append('search', search);

                const url = `${TENANT_API_BASE_URL}/themes?${query.toString()}`;
                const data = await Fetch.get<{
                    items: Theme[];
                    page: number;
                    total_pages: number;
                    total_count: number;
                }>(url, {
                    credentials: 'include',
                });

                dispatch(setThemeManagementTable(data.items));
                setCurrentPage(data.page);
                setTotalPages(data.total_pages);
                setTotalCount(data.total_count);
            } catch (err) {
                console.error('Error fetching themes:', err);
                setError(err instanceof Error ? err.message : 'Failed to fetch themes');
            } finally {
                setLoading(false);
            }
        },
        [dispatch],
    );

    const handleThemeEdit = (theme: ThemeFullInfoType) => {
        setSelectedThemeForEdit(theme);
        setShowThemeEdit(true);
    };

    const handleBackFromSettings = () => {
        setShowThemeEdit(false);
        setSelectedThemeForEdit(null);
    };

    useEffect(() => {
        setSearchTerm(filters.searchTerm || '');
        fetchThemeData({
            page: currentPage,
            pageSize: pageSize,
            search: searchTerm,
        });
    }, [currentPage, filters, pageSize, searchTerm, fetchThemeData]);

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
                    <h3 className="font-medium text-red-800">Error Loading Themes</h3>
                    <p className="mt-1 text-red-600">{error}</p>
                    <button
                        onClick={() => fetchThemeData({ page: 1, pageSize, search: searchTerm })}
                        className="mt-2 rounded bg-red-600 px-4 py-2 text-white hover:bg-red-700"
                    >
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    if (showThemeEdit && selectedThemeForEdit) {
        return (
            <div className="w-full px-8 py-6">
                <ThemeEditPage theme={selectedThemeForEdit} onBack={handleBackFromSettings} />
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
                            onClick={() => dispatch(openThemeModal())}
                            className="h-[40px] w-[244px] gap-5 rounded-[10px] bg-[#2463eb] text-white hover:bg-[#1d4ed8]"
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

                <ThemeFilterPanel
                    isOpen={isFilterOpen}
                    onOpenChange={setIsFilterOpen}
                    currentFilters={filters}
                    onFiltersChange={(updatedFilters) => {
                        setFilters(updatedFilters);
                        setCurrentPage(1);
                    }}
                />
                <div className="mt-4">
                    <ThemeManagementTable
                        loading={loading}
                        currentPage={currentPage}
                        totalCount={totalCount}
                        rowsPerPage={pageSize}
                        onPageChange={handlePageChange}
                        onThemeEdit={handleThemeEdit}
                    />
                </div>
            </div>
        </div>
    );
}
