'use client';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Paginator } from 'primereact/paginator';
import { useSelector } from 'react-redux';
import { RootState } from '@/lib/store';
interface Props {
    loading: boolean;
    currentPage: number;
    totalCount: number;
    rowsPerPage: number;
    onPageChange: (newPage: number, rowsPerPage: number) => void;
}
export default function AffiliateReportTable({
    currentPage,
    totalCount,
    rowsPerPage,
    onPageChange,
}: Props) {
    const tableData = useSelector((state: RootState) => state.affiliateReportTable);
    return (
        <div className="rounded-xl bg-white">
            <DataTable
                value={tableData.AffiliateReports}
                tableStyle={{ minWidth: '1200px' }}
                rowClassName={() => 'h-14 border-b'}
                className="custom-td-padding custom-pagination overflow-hidden rounded-xl text-left"
                footer={
                    <div className="float-right w-[100%] rounded-b-[15px] border border-t-0 border-gray-200">
                        <Paginator
                            className="float-right mr-3"
                            first={(currentPage - 1) * rowsPerPage}
                            rows={rowsPerPage}
                            totalRecords={totalCount}
                            rowsPerPageOptions={[5, 10, 25]}
                            template="PrevPageLink PageLinks NextPageLink RowsPerPageDropdown"
                            onPageChange={(e) => {
                                const newPage = Math.floor((e.first ?? 0) / e.rows) + 1;
                                onPageChange(newPage, e.rows);
                            }}
                        />
                    </div>
                }
            >
                <Column field="year" header="Year" />
                <Column field="month" header="Month" />
                <Column
                    field="currency"
                    header="Currency"
                    body={(rowData) => (
                        <div>
                            <span className="rounded bg-blue-100 px-2 py-1 text-xs text-blue-600">
                                {rowData.currency}
                            </span>
                        </div>
                    )}
                />
                <Column field="revenue_amount" header="Revenue Amount" />
            </DataTable>
        </div>
    );
}
