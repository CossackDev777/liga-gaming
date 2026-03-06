'use client';

import React from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Paginator } from 'primereact/paginator';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { RootState } from '@/lib/store';
import { useSelector } from 'react-redux';

interface Props {
    loading: boolean;
    currentPage: number;
    totalCount: number;
    rowsPerPage: number;
    onPageChange: (newPage: number, rowsPerPage: number) => void;
    setEditView: () => void;
    setEditVipSystemId: (vip_config_id: string) => void;
}
const formatDate = (timestamp: number | null) => {
    if (!timestamp) return '-';
    return new Date(timestamp * 1000).toLocaleString('en-GB', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
    });
};
export default function VipSystemConfigurationTable({
    currentPage,
    totalCount,
    rowsPerPage,
    onPageChange,
    setEditView,
    setEditVipSystemId,
}: Props) {
    const StatusBadge = ({ status }: { status: string }) => (
        <span
            className={
                status === 'English'
                    ? 'rounded bg-blue-100 px-2 py-1 text-xs text-blue-600'
                    : status === 'Thai'
                      ? 'rounded bg-yellow-100 px-2 py-1 text-xs text-yellow-600'
                      : 'rounded bg-pink-100 px-2 py-1 text-xs text-pink-600'
            }
        >
            {status}
        </span>
    );
    const renderLanguageStatus = () => (
        <div className="flex flex-col gap-1 text-xs">
            <div className="flex items-center gap-1">
                <StatusBadge status={'English'} />
                <StatusBadge status={'Thai'} />
            </div>
            <div className="flex items-center gap-1">
                <StatusBadge status={'Malaysia'} />
            </div>
        </div>
    );
    const tableData = useSelector((state: RootState) => state.vipSystemConfigurationTable);
    const handleEditClick = (vip_config_id: string) => {
        setEditView();
        setEditVipSystemId(vip_config_id);
    };
    return (
        <div className="rounded-xl bg-white">
            <DataTable
                value={tableData.vipsystems}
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
                <Column field="page_name" header="Configuration Name" />
                <Column header="Languages" body={renderLanguageStatus} />
                <Column field="created_by" header="Created By" />
                <Column
                    field="created_at"
                    header="Create At"
                    body={(rowData) => (
                        <div>
                            <span>{formatDate(rowData.created_at)}</span>
                        </div>
                    )}
                />
                <Column field="updated_by" header="Update By" />
                <Column
                    field="updated_at"
                    header="Update At"
                    body={(rowData) => (
                        <div>
                            <span>{formatDate(rowData.updated_at)}</span>
                        </div>
                    )}
                />
                <Column
                    field="status"
                    header="Status"
                    headerStyle={{
                        textAlign: 'center',
                        justifyContent: 'center',
                        display: 'flex',
                    }}
                    body={(rowData) => (
                        <div className="flex items-center justify-center">
                            <span
                                className={
                                    rowData.status === 'ACTIVE'
                                        ? 'rounded-full bg-[#E3FAEA] px-3 py-1 text-[12px] font-medium text-[#00A66F]'
                                        : 'rounded-full bg-red-100 px-3 py-1 text-[12px] font-medium text-red-600'
                                }
                            >
                                {rowData.status}
                            </span>
                        </div>
                    )}
                    bodyClassName="px-[15px]"
                />
                <Column
                    header="Action"
                    body={(rowData) => (
                        <div className="flex">
                            <div className="flex gap-2">
                                <Button
                                    className="cursor-pointer"
                                    size="icon"
                                    variant="ghost"
                                    onClick={() => handleEditClick(rowData.vip_config_id)}
                                >
                                    <Image
                                        src="/editBtn.png"
                                        alt="edit"
                                        width={36}
                                        height={30}
                                        className="h-[30px] w-9"
                                    />
                                </Button>
                            </div>
                        </div>
                    )}
                />
            </DataTable>
        </div>
    );
}
