'use client';

import { multiLevelAffiliateStructureMonthlyReport } from '@/data/api/Reports/multiLevelAffiliateStructureMonthlyReportTable';
import { Column } from 'primereact/column';
import { DataTable } from 'primereact/datatable';
import { Paginator } from 'primereact/paginator';

export interface MultiLevelAffiliateStructureMonthlyReportTableProps {
    reports: multiLevelAffiliateStructureMonthlyReport[];
    loading: boolean;
    currentPage: number;
    totalCount: number;
    rowsPerPage: number;
    onPageChange: (page: number, rowsPerPage: number) => void;
}

export default function MultiLevelAffiliateStructureMonthlyReportTable({
    reports,
    loading,
    currentPage,
    totalCount,
    rowsPerPage,
    onPageChange,
}: MultiLevelAffiliateStructureMonthlyReportTableProps) {
    const first = (currentPage - 1) * rowsPerPage;

    const renderTextRow = (text: string) => {
        return <span className="w-fit text-sm text-gray-900">{text}</span>;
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
                        header="Month Year"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={(row: multiLevelAffiliateStructureMonthlyReport) =>
                            renderTextRow(row.month_year)
                        }
                    />
                    <Column
                        header="Affiliate ID"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={(row: multiLevelAffiliateStructureMonthlyReport) =>
                            renderTextRow(row.affiliate_id)
                        }
                    />
                    <Column
                        header="Affiliate Name"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={(row: multiLevelAffiliateStructureMonthlyReport) =>
                            renderTextRow(row.affiliate_name)
                        }
                    />
                    <Column
                        header="Level"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={(row: multiLevelAffiliateStructureMonthlyReport) =>
                            renderTextRow(row.level.toString())
                        }
                    />
                    <Column
                        header="Path"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={(row: multiLevelAffiliateStructureMonthlyReport) =>
                            renderTextRow(row.path.join(' > '))
                        }
                    />
                    <Column
                        header="Parent Affiliate"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={(row: multiLevelAffiliateStructureMonthlyReport) =>
                            renderTextRow(row.parent_affiliate_name)
                        }
                    />
                    <Column
                        header="Direct Players"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={(row: multiLevelAffiliateStructureMonthlyReport) =>
                            renderTextRow(row.no_of_direct_players.toString())
                        }
                    />
                    <Column
                        header="Sub-Affiliates"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={(row: multiLevelAffiliateStructureMonthlyReport) =>
                            renderTextRow(row.no_of_sub_affiliates.toString())
                        }
                    />
                    <Column
                        header="Network Players"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={(row: multiLevelAffiliateStructureMonthlyReport) =>
                            renderTextRow(row.total_network_players.toString())
                        }
                    />
                    <Column
                        header="Comm. Players"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={(row: multiLevelAffiliateStructureMonthlyReport) =>
                            renderTextRow(row.commission_from_players.toString())
                        }
                    />
                    <Column
                        header="Comm. Sub-Aff."
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={(row: multiLevelAffiliateStructureMonthlyReport) =>
                            renderTextRow(row.commission_from_sub_affiliates.toString())
                        }
                    />
                    <Column
                        header="Total Comm."
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={(row: multiLevelAffiliateStructureMonthlyReport) =>
                            renderTextRow(row.total_commission.toString())
                        }
                    />
                </DataTable>
            </div>
        </div>
    );
}
