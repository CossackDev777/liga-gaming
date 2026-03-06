'use client';

import { OperatorPlayerBetHistory } from '@/data/api/Reports/operatorPlayerBetHistoryReportTable';
import { formatNumber } from '@/utils/textFormattingUtil';
import { Column } from 'primereact/column';
import { DataTable } from 'primereact/datatable';
import { Paginator } from 'primereact/paginator';

export interface OperatorPlayerBetHistoryReportTableProps {
    reports: OperatorPlayerBetHistory[];
    loading: boolean;
    currentPage: number;
    totalCount: number;
    rowsPerPage: number;
    onPageChange: (page: number, rowsPerPage: number) => void;
}

export default function OperatorPlayerBetHistoryReportTable({
    reports,
    loading,
    currentPage,
    totalCount,
    rowsPerPage,
    onPageChange,
}: OperatorPlayerBetHistoryReportTableProps) {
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

    const renderStatusRow = (text: string) => {
        const colorByStatus: Record<string, string> = {
            settled: 'text-[#01AA2E] bg-[#01AA2E]/15',
            pending: 'text-[#EBC324] bg-[#EBC324]/15',
            canceled: 'text-[#EB2424] bg-[#EB2424]/15',
            completed: 'text-[#007AFF] bg-[#007AFF]/15',
            refund: '',
            void: '',
        };
        const getStatusColor = (status: string) => {
            return colorByStatus[status.toLowerCase()] || 'text-[#007AFF] bg-[#007AFF]/15';
        };

        return (
            <div
                className={`rounded-md p-1 text-center text-sm text-gray-900 ${getStatusColor(text)}`}
            >
                {text}
            </div>
        );
    };

    const renderResultRow = (text: string) => {
        const colorByResult: Record<string, string> = {
            win: 'text-green-700',
            lose: 'text-red-700',
        };
        const getResultColor = (result: string) => {
            return colorByResult[result.toLowerCase()] || 'text-gray-900';
        };
        return (
            <span className={`w-fit text-sm text-gray-900 ${getResultColor(text)}`}>{text}</span>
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
                        header="Bet ID"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={(row: OperatorPlayerBetHistory) => renderTextRow(row.bet_id)}
                    />
                    <Column
                        header="Bet Time"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={(row: OperatorPlayerBetHistory) => renderTextRow(row.bet_time)}
                    />
                    <Column
                        header="Status"
                        headerClassName="py-[15px]"
                        headerStyle={{ justifyItems: 'center' }}
                        bodyClassName="py-[15px]"
                        body={(row: OperatorPlayerBetHistory) => renderStatusRow(row.bet_status)}
                    />
                    <Column
                        header="Player Name"
                        headerClassName="py-[15px]"
                        headerStyle={{ justifyItems: 'center' }}
                        bodyClassName="py-[15px]"
                        body={(row: OperatorPlayerBetHistory) => renderTextRow(row.player_name)}
                    />
                    <Column
                        header="Game Name"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={(row: OperatorPlayerBetHistory) => renderTextRow(row.game_name)}
                    />
                    <Column
                        header="Game ID"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={(row: OperatorPlayerBetHistory) => renderTextRow(row.game_id)}
                    />
                    <Column
                        header="Game Provider"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={(row: OperatorPlayerBetHistory) => renderTextRow(row.provider_name)}
                    />
                    <Column
                        header="Currency"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={(row: OperatorPlayerBetHistory) => renderTagRow(row.currency)}
                    />
                    <Column
                        header="Bet Amount"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={(row: OperatorPlayerBetHistory) =>
                            renderTextRow(formatNumber(row.bet_amount))
                        }
                    />
                    <Column
                        header="Result"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={(row: OperatorPlayerBetHistory) => renderResultRow(row.result || '-')}
                    />
                    <Column
                        header="Win Amount"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={(row: OperatorPlayerBetHistory) =>
                            renderTextRow(formatNumber(row.win_amount))
                        }
                    />
                </DataTable>
            </div>
        </div>
    );
}
