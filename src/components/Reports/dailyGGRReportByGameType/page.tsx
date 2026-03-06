import { defaultDailyGGRReportByGameTypeFilters } from '@/components/Sheet/reports/dailyGGRReportByGameTypeFilterPanel';
import DailyGGRReportByGameTypeTable from '@/components/Tables/Reports/DailyGGRReportByGameTypeTable';
import {
    DailyGGRReportByGameType,
    fetchDailyGGRReportByGameType,
} from '@/data/api/Reports/dailyGGRReportByGameType';
import { useEffect, useMemo, useState } from 'react';
import Exports from './components/Exports';
import Filters, { DailyGGRReportByGameTypeFilters } from './components/Filters';
import Header from './components/Header';

export default function DailyGGRReportByGameTypePage() {
    const [reports, setReports] = useState<DailyGGRReportByGameType[]>([]);
    const [filters, setFilters] = useState<DailyGGRReportByGameTypeFilters>(
        defaultDailyGGRReportByGameTypeFilters,
    );
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [refreshCounter, setRefreshCounter] = useState(0);

    const [currentPage, setCurrentPage] = useState(1);
    const [totalCount, setTotalCount] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    const selectedGameCategories = useMemo(
        () =>
            Object.entries(filters.gameCategories || {})
                .filter(([_, checked]) => checked)
                .map(([category]) => category),
        [filters.gameCategories],
    );

    useEffect(() => {
        const load = async () => {
            try {
                setLoading(true);
                const params = {
                    page: currentPage,
                    pageSize: rowsPerPage,
                    startDate: filters.startDate,
                    endDate: filters.endDate,
                    gameCategories: selectedGameCategories,
                };
                const res = await fetchDailyGGRReportByGameType(params);

                setTotalCount(res.pagination.total_records);
                setReports(res.data);
                setError(null);
            } catch (err: unknown) {
                const message = err instanceof Error ? err.message : 'An unexpected error occurred';
                setError(message);
                setReports([]);
                setTotalCount(0);
                console.error('Error fetching Daily GGR Report By Game Type:', err);
            } finally {
                setLoading(false);
            }
        };

        load();
    }, [currentPage, rowsPerPage, filters, refreshCounter, selectedGameCategories]);

    const handlePageChange = (newPage: number, newPageSize: number) => {
        if (newPageSize !== rowsPerPage) {
            setRowsPerPage(newPageSize);
            setCurrentPage(1);
        } else {
            setCurrentPage(newPage);
        }
    };

    const handleFiltersChange = (newFilters: DailyGGRReportByGameTypeFilters) => {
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
                    <h3 className="font-medium text-red-800">
                        Error Loading Daily GGR Report By Game Type
                    </h3>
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
        <div>
            <div className="w-full">
                <div className="space-y-4 px-8 py-6">
                    <Header title="Daily GGR Report By Game Type" />

                    <Exports
                        filters={{
                            startDate: filters.startDate,
                            endDate: filters.endDate,
                            gameCategories: selectedGameCategories,
                        }}
                    />

                    <Filters filters={filters} onFiltersChange={handleFiltersChange} />

                    <DailyGGRReportByGameTypeTable
                        reports={reports}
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
