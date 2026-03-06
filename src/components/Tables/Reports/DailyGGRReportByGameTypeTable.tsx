'use client';

import { DailyGGRReportByGameType } from '@/data/api/Reports/dailyGGRReportByGameType';
import { formatNumber } from '@/utils/textFormattingUtil';
import { Column } from 'primereact/column';
import { DataTable } from 'primereact/datatable';
import { Paginator } from 'primereact/paginator';

export interface DailyGGRReportByGameTypeTableProps {
    reports: DailyGGRReportByGameType[];
    loading: boolean;
    currentPage: number;
    totalCount: number;
    rowsPerPage: number;
    onPageChange: (page: number, rowsPerPage: number) => void;
}

export default function DailyGGRReportByGameTypeTable({
    reports,
    loading,
    currentPage,
    totalCount,
    rowsPerPage,
    onPageChange,
}: DailyGGRReportByGameTypeTableProps) {
    const first = (currentPage - 1) * rowsPerPage;

    const renderTextRow = (text: string) => {
        return (
            <span className="flex items-center justify-center text-[14px] font-normal text-[#222222]">
                {text}
            </span>
        );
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
        <div className="flex flex-col gap-4 pb-5">
            <div className="rounded-[15px] bg-white text-left">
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
                        body={(row: DailyGGRReportByGameType) => renderTextRow(row.report_date)}
                    />
                    <Column
                        header="Game Category"
                        headerClassName="py-[15px]"
                        headerStyle={{ justifyItems: 'center' }}
                        bodyClassName="py-[15px]"
                        body={(row: DailyGGRReportByGameType) => renderTagRow(row.game_category)}
                    />
                    <Column
                        header="Currency"
                        headerClassName="py-[15px]"
                        headerStyle={{ justifyItems: 'center' }}
                        bodyClassName="py-[15px]"
                        body={(row: DailyGGRReportByGameType) => renderTagRow(row.currency)}
                    />
                    <Column
                        header="Total Bet Amount"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={(row: DailyGGRReportByGameType) =>
                            renderTextRow(formatNumber(row.total_bet_amount))
                        }
                    />
                    <Column
                        header="GGR"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={(row: DailyGGRReportByGameType) =>
                            renderTextRow(formatNumber(row.ggr))
                        }
                    />
                </DataTable>
            </div>
        </div>
    );
}
