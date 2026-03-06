'use client';

import { MonthlyTrafficSourcePerformance } from '@/data/api/Reports/monthlyTrafficSourcePerformanceTable';
import { formatNumber } from '@/utils/textFormattingUtil';
import { Column } from 'primereact/column';
import { DataTable } from 'primereact/datatable';
import { Paginator } from 'primereact/paginator';

export interface MonthlyTrafficSourcePerformanceTableProps {
    reports: MonthlyTrafficSourcePerformance[];
    loading: boolean;
    currentPage: number;
    totalCount: number;
    rowsPerPage: number;
    onPageChange: (page: number, rowsPerPage: number) => void;
}

export default function MonthlyTrafficSourcePerformanceTable({
    reports,
    loading,
    currentPage,
    totalCount,
    rowsPerPage,
    onPageChange,
}: MonthlyTrafficSourcePerformanceTableProps) {
    const first = (currentPage - 1) * rowsPerPage;

    const renderTextRow = (text: string) => {
        return <span className="text-sm text-gray-700">{text}</span>;
    };

    const renderTagRow = (text: string) => {
        return (
            <div className="rounded-md bg-[#2463EB1A] p-1 text-center text-sm text-[#2463EB]">
                {text}
            </div>
        );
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
                header="Month Year"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px]"
                body={(row: MonthlyTrafficSourcePerformance) => renderTextRow(row.month_year)}
            />
            <Column
                header="Source Type"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px]"
                body={(row: MonthlyTrafficSourcePerformance) => renderTextRow(row.source_type)}
            />
            <Column
                header="Affiliate ID"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px]"
                body={(row: MonthlyTrafficSourcePerformance) => renderTextRow(row.affiliate_id)}
            />
            <Column
                header="No Players"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px]"
                body={(row: MonthlyTrafficSourcePerformance) => formatNumber(row.no_players)}
            />
            <Column
                header="Visitor"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px]"
                body={(row: MonthlyTrafficSourcePerformance) => formatNumber(row.visitor)}
            />
            <Column
                header="Session"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px]"
                body={(row: MonthlyTrafficSourcePerformance) => formatNumber(row.session)}
            />
            <Column
                header="Count FTD"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px]"
                body={(row: MonthlyTrafficSourcePerformance) => formatNumber(row.count_ftd)}
            />
            <Column
                header="Currency"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px]"
                body={(row: MonthlyTrafficSourcePerformance) => renderTagRow(row.currency)}
            />
            <Column
                header="Total Deposits"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px]"
                body={(row: MonthlyTrafficSourcePerformance) => formatNumber(row.total_deposits)}
            />
            <Column
                header="Total GGR"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px]"
                body={(row: MonthlyTrafficSourcePerformance) => formatNumber(row.total_ggr)}
            />
            <Column
                header="Avg Deposit"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px]"
                body={(row: MonthlyTrafficSourcePerformance) => formatNumber(row.avg_deposit)}
            />
        </DataTable>
    );
}
