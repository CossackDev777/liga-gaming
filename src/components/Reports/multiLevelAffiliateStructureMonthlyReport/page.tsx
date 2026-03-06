'use client';

import MultiLevelAffiliateStructureMonthlyReportTable from '@/components/Tables/Reports/MultiLevelAffiliateStructureMonthlyReportTable';
import {
    fetchMultiLevelAffiliateStructureMonthlyReport,
    multiLevelAffiliateStructureMonthlyReport,
} from '@/data/api/Reports/multiLevelAffiliateStructureMonthlyReportTable';
import { useEffect, useState } from 'react';
import Exports from './components/Exports';
import Filters, { MultiLevelAffiliateStructureMonthlyReportFilters } from './components/Filters';
import Header from './components/Header';

export default function MultiLevelAffiliateStructureMonthlyReportPage() {
    const [reports, setReports] = useState<multiLevelAffiliateStructureMonthlyReport[]>([]);
    const [filters, setFilters] = useState<MultiLevelAffiliateStructureMonthlyReportFilters>({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [currentPage, setCurrentPage] = useState(1);
    const [totalCount, setTotalCount] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [refreshCounter, setRefreshCounter] = useState(0);

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const res = await fetchMultiLevelAffiliateStructureMonthlyReport({
                    page: currentPage,
                    pageSize: rowsPerPage,
                    month: filters.month,
                    year: filters.year,
                    affiliateName: filters.affiliateName,
                });
                setReports(res.data);
                setTotalCount(res.pagination.total_records);
            } catch (error) {
                console.error('Error fetching report data:', error);
                setReports([]);
                setTotalCount(0);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [currentPage, rowsPerPage, filters, refreshCounter]);

    const handlePageChange = (newPage: number, newPageSize: number) => {
        if (newPageSize !== rowsPerPage) {
            setRowsPerPage(newPageSize);
            setCurrentPage(1);
        } else {
            setCurrentPage(newPage);
        }
    };

    const handleFiltersChange = (newFilters: MultiLevelAffiliateStructureMonthlyReportFilters) => {
        setFilters(newFilters);
        setCurrentPage(1);
    };

    const handleRefresh = () => {
        setError(null);
        setRefreshCounter((count) => count + 1);
    };

    if (error) {
        return (
            <div className="px-8 py-2">
                <div className="rounded-md border border-red-200 bg-red-50 p-4">
                    <h3 className="font-medium text-red-800">Error Loading Report</h3>
                    <p className="mt-1 text-red-600">{error}</p>
                    <button
                        onClick={handleRefresh}
                        className="mt-2 rounded bg-red-600 px-4 py-2 text-white hover:bg-red-700"
                    >
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-4 px-8 py-6">
            <Header title="Multi-Level Affiliate Structure Monthly Report" />

            <Exports filters={filters} />

            <Filters filters={filters} onFiltersChange={handleFiltersChange} />

            <MultiLevelAffiliateStructureMonthlyReportTable
                reports={reports}
                loading={loading}
                totalCount={totalCount}
                currentPage={currentPage}
                rowsPerPage={rowsPerPage}
                onPageChange={handlePageChange}
            />
        </div>
    );
}
