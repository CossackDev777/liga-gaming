import OperatorPlayerBetHistoryReportTable from '@/components/Tables/Reports/OperatorPlayerBetHistoryReportTable';
import {
    fetchOperatorPlayerBetHistory,
    OperatorPlayerBetHistory,
} from '@/data/api/Reports/operatorPlayerBetHistoryReportTable';
import { useEffect, useState } from 'react';
import Exports from './components/Exports';
import Filters, { OperatorPlayerBetHistoryFilters } from './components/Filters';
import Header from './components/Header';

export const defaultOperatorPlayerBetHistoryFilters: OperatorPlayerBetHistoryFilters = {
    startDate: undefined,
    endDate: undefined,
    playerName: undefined,
    betId: undefined,
};

export default function OperatorPlayerBetHistoryPage() {
    const [reports, setReports] = useState<OperatorPlayerBetHistory[]>([]);
    const [filters, setFilters] = useState<OperatorPlayerBetHistoryFilters>(
        defaultOperatorPlayerBetHistoryFilters,
    );
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    const [currentPage, setCurrentPage] = useState(1);
    const [totalCount, setTotalCount] = useState(0);
    const [pageSize, setPageSize] = useState(10);
    const [refreshCounter, setRefreshCounter] = useState(0);

    useEffect(() => {
        const loadReports = async () => {
            setLoading(true);
            setError(null);
            try {
                const res = await fetchOperatorPlayerBetHistory({
                    ...filters,
                    page: currentPage,
                    pageSize,
                });
                setReports(res.data);
                setTotalCount(res.pagination.total_records);
            } catch (error: unknown) {
                if (!(error instanceof Error)) return;
                setError(error.message || 'An unexpected error occurred.');
                setReports([]);
                setTotalCount(0);
            } finally {
                setLoading(false);
            }
        };

        loadReports();
    }, [currentPage, pageSize, filters, refreshCounter]);

    const handlePageChange = (newPage: number, newPageSize: number) => {
        if (newPageSize !== pageSize) {
            setPageSize(newPageSize);
            setCurrentPage(1);
        } else {
            setCurrentPage(newPage);
        }
    };

    const handleFiltersChange = (newFilters: OperatorPlayerBetHistoryFilters) => {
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
            <Header title="Operator Player Bet History Report" />

            <Exports filters={filters} />

            <Filters filters={filters} onFiltersChange={handleFiltersChange} />

            <OperatorPlayerBetHistoryReportTable
                reports={reports}
                loading={loading}
                currentPage={currentPage}
                totalCount={totalCount}
                rowsPerPage={pageSize}
                onPageChange={handlePageChange}
            />
        </div>
    );
}
