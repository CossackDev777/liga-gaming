'use client';

import Searchbar from '@/components/Search/Search';
import {
    defaultAdminWalletOperationFilterState,
    AdminWalletOperationFilterState,
} from '@/components/Sheet/adminWalletOperation/adminWalletOperationFilterPanel';
import { Filter } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { fetchOperations } from '@/data/api/TransactionWallet/adminWalletOperation';
import { AdminWalletTransfer } from '@/types/adminWalletOperationTypes';
import AdminWalletOperationFilterPanel from '@/components/Sheet/adminWalletOperation/adminWalletOperationFilterPanel';
import AdminWalletOperationTable from '@/components/Tables/TransactionWallet/AdminWalletOperationTable';
import { useTranslations } from 'next-intl';
import { toast } from 'react-toastify';

const AdminWalletOperationPage = () => {
    const t = useTranslations('AdminWalletOperation');

    const [searchTerm, setSearchTerm] = useState('');
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [filters, setLocalFilters] = useState<AdminWalletOperationFilterState>(
        defaultAdminWalletOperationFilterState,
    );
    const [totalRecords, setTotalRecords] = useState(0);
    const [loading, setLoading] = useState(false);
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [transfers, setTransfers] = useState<AdminWalletTransfer[]>([]);

    const loadData = useCallback(async () => {
        setLoading(true);
        try {
            const res = await fetchOperations(page, pageSize, searchTerm, filters);
            setTransfers(res.data);
            setTotalRecords(res.total_count);
        } catch (err) {
            const error = err instanceof Error ? err.message : 'Failed to fetch operations';
            toast.error(error);
        } finally {
            setLoading(false);
        }
    }, [page, pageSize, searchTerm, filters]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    useEffect(() => {
        setPage(1);
    }, [filters, searchTerm]);

    const handlePageChange = (newPage: number, newSize: number) => {
        setPage(newPage);
        setPageSize(newSize);
    };

    return (
        <div className="flex flex-col gap-5 px-8 py-7">
            {/* Title */}
            <h1 className="text-xl font-semibold">{t('title')}</h1>

            {/* Searchbar and Filter */}
            <div className="flex flex-col flex-wrap justify-between gap-3 sm:flex-row sm:items-center">
                <div className="flex-1">
                    <Searchbar
                        triggerType="page"
                        searchTerm={searchTerm}
                        onSearchChange={setSearchTerm}
                        placeholder={t('searchPlaceholder')}
                    />
                </div>
                <button
                    type="button"
                    className="bg-card border-stroke flex cursor-pointer items-center gap-2 rounded-lg border px-5 py-3 duration-200 hover:scale-102"
                    onClick={() => setIsFilterOpen(true)}
                >
                    <Filter className="size-6" />
                    <span className="text-sm">{t('filterButton')}</span>
                </button>
            </div>

            {/* Table */}
            <AdminWalletOperationTable
                transactions={transfers}
                totalRecords={totalRecords}
                loading={loading}
                page={page}
                pageSize={pageSize}
                onPageChange={handlePageChange}
            />

            {/* Filter Sidebar */}
            <AdminWalletOperationFilterPanel
                isOpen={isFilterOpen}
                onOpenChange={setIsFilterOpen}
                currentFilters={filters}
                onFiltersChange={(updatedFilters) => {
                    setLocalFilters(updatedFilters);
                }}
            />
        </div>
    );
};

export default AdminWalletOperationPage;
