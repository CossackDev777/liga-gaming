'use client';

import DailyNGRReportTable from '@/components/Tables/Reports/DailyNGRReportTable';
import type { DailyNGRReport } from '@/data/api/Reports/dailyNGRReportTable';
import { fetchDailyNGRReports } from '@/data/api/Reports/dailyNGRReportTable';
import { useEffect, useMemo, useState } from 'react';
import Exports from './components/Exports';
import { DailyNGRReportFilters } from './components/Filters';
import Filters from './components/Filters';
import Header from './components/Header';

export const defaultDailyNGRReportFilters: DailyNGRReportFilters = {
    dateFrom: undefined,
    dateTo: undefined,
    currencies: {
        USD: false,
        EUR: false,
        MYR: false,
        THB: false,
        SGD: false,
    },
};

export default function DailyNGRReportPage() {
    const [reports, setReports] = useState<DailyNGRReport[]>([]);
    const [filters, setFilters] = useState<DailyNGRReportFilters>(defaultDailyNGRReportFilters);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [currentPage, setCurrentPage] = useState(1);
    const [totalCount, setTotalCount] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [refreshCounter, setRefreshCounter] = useState(0);

    const selectedCurrencies = useMemo(() => {
        return Object.entries(filters.currencies || {})
            .filter(([_, checked]) => checked)
            .map(([currency]) => currency);
    }, [filters.currencies]);

    useEffect(() => {
        const load = async () => {
            try {
                setLoading(true);
                setError(null);
                const res = await fetchDailyNGRReports({
                    page: currentPage,
                    pageSize: rowsPerPage,
                    startDate: filters.dateFrom,
                    endDate: filters.dateTo,
                    currencies: selectedCurrencies,
                });
                setTotalCount(res.pagination.total_records);
                setReports(res.data);
            } catch (err) {
                console.error('Error fetching Daily NGR Reports:', err);
                setError(err instanceof Error ? err.message : 'Failed to fetch reports');
            } finally {
                setLoading(false);
            }
        };

        load();
    }, [currentPage, rowsPerPage, filters, selectedCurrencies, refreshCounter]);

    const handlePageChange = (newPage: number, newPageSize: number) => {
        if (newPageSize !== rowsPerPage) {
            setRowsPerPage(newPageSize);
            setCurrentPage(1);
        } else {
            setCurrentPage(newPage);
        }
    };

    const handleFiltersChange = (newFilters: DailyNGRReportFilters) => {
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
                    <h3 className="font-medium text-red-800">Error Loading Daily NGR Report</h3>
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
        <div className="w-full space-y-4 px-8 py-6">
            <Header title="Daily NGR Report" />

            <Exports
                filters={{
                    startDate: filters.dateFrom,
                    endDate: filters.dateTo,
                    currencies: selectedCurrencies,
                }}
            />

            <Filters filters={filters} onFiltersChange={handleFiltersChange} />

            <DailyNGRReportTable
                reports={reports}
                loading={loading}
                currentPage={currentPage}
                totalCount={totalCount}
                rowsPerPage={rowsPerPage}
                onPageChange={handlePageChange}
            />
        </div>
    );
}
