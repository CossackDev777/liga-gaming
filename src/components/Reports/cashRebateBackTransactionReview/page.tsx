import {
    CashRebateBackTransactionReviewFilters,
    defaultCashRebateBackTransactionReviewFilters,
} from '@/components/Sheet/reports/cashRebateBackTransactionReviewFilterPanel';
import CashRebateBackTransactionReviewTable from '@/components/Tables/Reports/CashRebateBackTransactionReviewTable';
import {
    CashRebateBackTransactionReview,
    fetchCashRebateBackTransactions,
} from '@/data/api/Reports/cashRebateBackTransactionReviewTable';
import { useEffect, useState } from 'react';
import Filters from './components/Filters';
import Header from './components/Header';
import Exports from './components/Exports';

export default function CashRebateBackTransactionReviewPage() {
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [reports, setReports] = useState<CashRebateBackTransactionReview[]>([]);
    const [totalCount, setTotalCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState<CashRebateBackTransactionReviewFilters>(
        defaultCashRebateBackTransactionReviewFilters,
    );

    useEffect(() => {
        const load = async () => {
            try {
                setLoading(true);
                const res = await fetchCashRebateBackTransactions({
                    page: currentPage,
                    pageSize: rowsPerPage,
                    startDate: filters.startDate,
                    endDate: filters.endDate,
                    username: filters.userName,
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
    }, [currentPage, rowsPerPage, filters]);

    const handlePageChange = (newPage: number, newPageSize: number) => {
        if (newPageSize !== rowsPerPage) {
            setRowsPerPage(newPageSize);
            setCurrentPage(1);
        } else {
            setCurrentPage(newPage);
        }
    };

    const handleFiltersChange = (newFilters: CashRebateBackTransactionReviewFilters) => {
        setFilters(newFilters);
        setCurrentPage(1);
    };

    return (
        <div className="w-full">
            <div className="space-y-4 px-8 py-6">
                <Header title="Cash Rebate/Back Transaction Review" />

                <Exports filters={filters} />

                <Filters filters={filters} onFiltersChange={handleFiltersChange} />

                <CashRebateBackTransactionReviewTable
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
