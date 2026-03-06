'use client';

import { DailyGameRTPProviderPerformance } from '@/data/api/Reports/dailyGameRTPProviderPerformanceTable';
import { formatNumber } from '@/utils/textFormattingUtil';
import { Column } from 'primereact/column';
import { DataTable } from 'primereact/datatable';
import { Paginator } from 'primereact/paginator';

export interface DailyGameRTPTableProps {
    reports: DailyGameRTPProviderPerformance[];
    loading: boolean;
    currentPage: number;
    totalCount: number;
    rowsPerPage: number;
    onPageChange: (page: number, rowsPerPage: number) => void;
}

export default function DailyGameRTPProviderPerformanceTable({
    reports,
    loading,
    currentPage,
    totalCount,
    rowsPerPage,
    onPageChange,
}: DailyGameRTPTableProps) {
    const first = (currentPage - 1) * rowsPerPage;

    const renderTextRow = (text: string) => {
        return <span className="w-fit text-sm text-gray-900">{text}</span>;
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
        <div className="relative space-y-4">
            <div className="rounded-[15px] bg-white text-left">
                <DataTable
                    value={reports}
                    tableStyle={{ minWidth: '100rem' }}
                    rowClassName={() => 'h-14 border-b'}
                    className="custom-td-padding custom-pagination overflow-hidden rounded-[15px]"
                    footer={
                        <div className="float-right w-[100%] rounded-b-[15px] border border-t-0 border-gray-200">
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
                        body={(row: DailyGameRTPProviderPerformance) =>
                            renderTextRow(row.report_date)
                        }
                    />
                    <Column
                        header="Game Name"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={(row: DailyGameRTPProviderPerformance) =>
                            renderTextRow(row.game_name)
                        }
                    />
                    <Column
                        header="Provider"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={(row: DailyGameRTPProviderPerformance) =>
                            renderTextRow(row.provider_name)
                        }
                    />
                    <Column
                        header="Category"
                        headerClassName="py-[15px]"
                        headerStyle={{ justifyItems: 'center' }}
                        bodyClassName="py-[15px]"
                        body={(row: DailyGameRTPProviderPerformance) =>
                            renderTagRow(row.game_category)
                        }
                    />
                    <Column
                        header="Currency"
                        headerClassName="py-[15px]"
                        headerStyle={{ justifyItems: 'center' }}
                        bodyClassName="py-[15px]"
                        body={(row: DailyGameRTPProviderPerformance) => renderTagRow(row.currency)}
                    />
                    <Column
                        header="Bet Count"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={(row: DailyGameRTPProviderPerformance) =>
                            renderTextRow(formatNumber(row.total_bet_count))
                        }
                    />
                    <Column
                        header="Bet Amount"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={(row: DailyGameRTPProviderPerformance) =>
                            renderTextRow(formatNumber(row.total_bet_amount))
                        }
                    />
                    <Column
                        header="Pending Bet"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={(row: DailyGameRTPProviderPerformance) =>
                            renderTextRow(formatNumber(row.total_pending_bet_amount))
                        }
                    />
                    <Column
                        header="Win Amount"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={(row: DailyGameRTPProviderPerformance) =>
                            renderTextRow(formatNumber(row.total_win_amount))
                        }
                    />
                    <Column
                        header="Actual RTP"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={(row: DailyGameRTPProviderPerformance) =>
                            renderTextRow(formatNumber(row.actual_rtp))
                        }
                    />
                    <Column
                        header="Total GGR"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={(row: DailyGameRTPProviderPerformance) =>
                            renderTextRow(formatNumber(row.total_ggr))
                        }
                    />
                </DataTable>
            </div>
        </div>
    );
}
