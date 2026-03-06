import { AffiliateCommissionPerformanceReportFilters } from '@/components/Sheet/reports/AffiliateCommissionPerformanceReportFilterPanel';
import AffiliateCommissionPerformanceReportTable from '@/components/Tables/Reports/AffiliateCommissionPerformanceReportTable';
import {
    AffiliateCommissionPerformanceReport,
    fetchAffiliateCommissionPerformanceReport,
} from '@/data/api/Reports/AffiliateCommissionPerformanceReportTable';
import { useEffect, useState } from 'react';
import Filters from './components/Filters';
import Header from './components/Header';
import Exports from './components/Exports';

export default function AffiliateCommissionPerformanceReportPage() {
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalCount, setTotalCount] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [reports, setReports] = useState<AffiliateCommissionPerformanceReport[]>([]);
    const [filters, setFilters] = useState<AffiliateCommissionPerformanceReportFilters>({});

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const res = await fetchAffiliateCommissionPerformanceReport({
                    page: currentPage,
                    pageSize: rowsPerPage,
                    month: filters.month,
                    year: filters.year,
                    affiliateId: filters.affiliateId,
                    affiliateUsername: filters.affiliateUsername,
                });
                setReports(res.data);
                setTotalCount(res.pagination.total_records);
            } catch (error) {
                console.error('Error fetching report data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [currentPage, rowsPerPage, filters]);

    const handlePageChange = (newPage: number, newPageSize: number) => {
        if (newPageSize !== rowsPerPage) {
            setRowsPerPage(newPageSize);
            setCurrentPage(1);
        } else {
            setCurrentPage(newPage);
        }
    };

    const handleFiltersChange = (newFilters: AffiliateCommissionPerformanceReportFilters) => {
        setFilters(newFilters);
        setCurrentPage(1);
    };

    return (
        <div className="space-y-4 px-8 py-6">
            <Header title="Affiliate Commission Performance Report" />

            <Exports filters={filters} />

            <Filters filters={filters} onFiltersChange={handleFiltersChange} />

            <AffiliateCommissionPerformanceReportTable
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
