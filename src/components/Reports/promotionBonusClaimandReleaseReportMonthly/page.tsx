import { defaultPromotionBonusClaimandReleaseReportMonthlyFilters } from '@/components/Sheet/reports/promotionBonusClaimandReleaseReportMonthlyFilterPanel';
import PromotionBonusClaimandReleaseReportMonthlyTable from '@/components/Tables/Reports/PromotionBonusClaimandReleaseReportMonthlyTable';
import {
    fetchPromotionBonusClaimandReleaseReportMonthly,
    PromotionBonusClaimandReleaseReportMonthly,
} from '@/data/api/Reports/promotionBonusClaimandReleaseReportMonthlyTable';
import { useEffect, useState } from 'react';
import Exports from './components/Exports';
import Filters, { PromotionBonusClaimandReleaseReportMonthlyFilters } from './components/Filters';
import Header from './components/Header';

export default function PromotionBonusClaimandReleaseReportMonthlyPage() {
    const [reports, setReports] = useState<PromotionBonusClaimandReleaseReportMonthly[]>([]);
    const [filters, setFilters] = useState<PromotionBonusClaimandReleaseReportMonthlyFilters>(
        defaultPromotionBonusClaimandReleaseReportMonthlyFilters,
    );
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [currentPage, setCurrentPage] = useState<number>(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [totalCount, setTotalCount] = useState(0);
    const [refreshCounter, setRefreshCounter] = useState(0);

    useEffect(() => {
        const load = async () => {
            try {
                setLoading(true);
                const res = await fetchPromotionBonusClaimandReleaseReportMonthly({
                    page: currentPage,
                    pageSize: rowsPerPage,
                    month: filters.month,
                    year: filters.year,
                    promotionName: filters.promotionName,
                });

                setReports(res.data);
                setTotalCount(res.pagination.total_records);
            } catch (err) {
                console.error('Failed to load cash rebate/back transactions', err);
                setReports([]);
                setTotalCount(0);
            } finally {
                setLoading(false);
            }
        };

        load();
    }, [currentPage, rowsPerPage, filters, refreshCounter]);

    const handlePageChange = (newPage: number, newPageSize: number) => {
        if (newPageSize !== rowsPerPage) {
            setRowsPerPage(newPageSize);
            setCurrentPage(1);
        } else {
            setCurrentPage(newPage);
        }
    };

    const handleFiltersChange = (newFilters: PromotionBonusClaimandReleaseReportMonthlyFilters) => {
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
        <div className="w-full">
            <div className="space-y-4 px-8 py-6">
                <Header title="Promotion/Bonus Claim and Release Report Monthly" />

                <Exports filters={filters} />

                <Filters filters={filters} onFiltersChange={handleFiltersChange} />

                <PromotionBonusClaimandReleaseReportMonthlyTable
                    reports={reports}
                    loading={loading}
                    currentPage={currentPage}
                    totalCount={totalCount}
                    rowsPerPage={rowsPerPage}
                    onPageChange={handlePageChange}
                />
            </div>
        </div>
    );
}
