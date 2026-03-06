'use client';

import type { DailyNGRReport } from '@/data/api/Reports/dailyNGRReportTable';
import { formatNumber } from '@/utils/textFormattingUtil';
import { Column } from 'primereact/column';
import { DataTable } from 'primereact/datatable';
import { Paginator } from 'primereact/paginator';

interface DailyNGRReportTableProps {
    reports: DailyNGRReport[];
    loading: boolean;
    currentPage: number;
    totalCount: number;
    rowsPerPage: number;
    onPageChange: (newPage: number, newPageSize: number) => void;
}

export default function DailyNGRReportTable({
    reports,
    loading,
    currentPage,
    totalCount,
    rowsPerPage,
    onPageChange,
}: DailyNGRReportTableProps) {
    const first = (currentPage - 1) * rowsPerPage;

    const renderReportDate = (row: DailyNGRReport) => {
        return <span className="text-sm text-gray-900">{row.report_date}</span>;
    };

    const renderCurrency = (row: DailyNGRReport) => {
        return (
            <span className="inline-flex items-center justify-center rounded-[5px] bg-[rgba(36,99,235,0.1)] px-2 py-1 text-sm font-medium text-[#2463EB]">
                {row.currency}
            </span>
        );
    };

    const renderTotalBetAmount = (row: DailyNGRReport) => {
        return <span className="text-sm text-gray-900">{formatNumber(row.total_bet_amount)}</span>;
    };

    const renderTotalWinAmount = (row: DailyNGRReport) => {
        return <span className="text-sm text-gray-900">{formatNumber(row.total_win_amount)}</span>;
    };

    const renderGGR = (row: DailyNGRReport) => {
        return <span className="text-sm text-gray-900">{formatNumber(row.ggr)}</span>;
    };

    const renderBonusCosts = (row: DailyNGRReport) => {
        return <span className="text-sm text-gray-900">{formatNumber(row.bonus_costs)}</span>;
    };

    const renderAffiliateCommissions = (row: DailyNGRReport) => {
        return (
            <span className="text-sm text-gray-900">{formatNumber(row.affiliate_commissions)}</span>
        );
    };

    const renderOtherCosts = (row: DailyNGRReport) => {
        return <span className="text-sm text-gray-900">{formatNumber(row.other_costs)}</span>;
    };

    const renderNGR = (row: DailyNGRReport) => {
        return <span className="text-sm text-gray-900">{formatNumber(row.ngr)}</span>;
    };

    if (loading) {
        return (
            <div className="p-8 text-center">
                <div className="mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
                <p className="mt-2 text-gray-600">Loading reports...</p>
            </div>
        );
    }
    if (reports.length === 0) {
        return (
            <div className="p-8 text-center text-gray-500">
                <p>No reports found.</p>
            </div>
        );
    }

    return (
        <DataTable
            value={reports}
            loading={loading}
            rowClassName={() => 'h-14 border-b'}
            className="custom-td-padding custom-pagination overflow-hidden rounded-[15px]"
            emptyMessage={loading ? 'Loading report...' : 'No reports found.'}
            footer={
                <div className="float-right w-full rounded-b-[15px] border border-t-0 border-gray-200">
                    <Paginator
                        className="float-right mr-3"
                        first={first}
                        rows={rowsPerPage}
                        totalRecords={totalCount}
                        rowsPerPageOptions={[5, 10, 25, 50]}
                        template="PrevPageLink PageLinks NextPageLink RowsPerPageDropdown"
                        onPageChange={(e) => {
                            const newPage = Math.floor((e.first ?? 0) / e.rows) + 1;
                            onPageChange(newPage, e.rows);
                        }}
                    />
                </div>
            }
        >
            <Column
                header="Date"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px]"
                body={renderReportDate}
            />
            <Column
                header="Currency"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px]"
                body={renderCurrency}
            />
            <Column
                header="Total Bet Amount"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px]"
                body={renderTotalBetAmount}
            />
            <Column
                header="Total Win Amount"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px]"
                body={renderTotalWinAmount}
            />
            <Column
                header="GGR"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px]"
                body={renderGGR}
            />
            <Column
                header="Bonus Costs"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px]"
                body={renderBonusCosts}
            />
            <Column
                header="Affiliate Commissions"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px]"
                body={renderAffiliateCommissions}
            />
            <Column
                header="Other Costs"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px]"
                body={renderOtherCosts}
            />
            <Column
                header="NGR"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px]"
                body={renderNGR}
            />
        </DataTable>
    );
}
