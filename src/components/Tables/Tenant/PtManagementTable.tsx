'use client';
import React, { useState } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Paginator } from 'primereact/paginator';
import { useDispatch, useSelector } from 'react-redux';
import { fetchPtTemplateDetail } from '@/data/api/Tenant/ptManagementTable';
import {
    openModal as openPtModal,
    setPtTemplateEditConfig,
    setIsAdd,
} from '@/lib/store/slices/modalSlices/Tenant/ptTemplateManagementModalSlice';
import { RootState } from '@/lib/store';
import { toast } from 'react-toastify';
import { getTenantId } from '@/utils/authStorage';
interface Props {
    loading: boolean;
    currentPage: number;
    totalCount: number;
    rowsPerPage: number;
    onPageChange: (newPage: number, rowsPerPage: number) => void;
}

type PtPercentageItem = {
    provider_name: string;
    pt_percentage: number;
};

type PtTemplate = {
    id: string;
    name: string;
    description?: string;
    pt_percentage_by_category: Record<string, PtPercentageItem[]>;
};

export default function PtManagementTable({
    loading = false,
    currentPage,
    totalCount,
    rowsPerPage,
    onPageChange,
}: Props) {
    const tenantId = getTenantId();
    const dispatch = useDispatch();
    const [tableLoading, setTableLoading] = useState(false);

    const ptTemplates = useSelector(
        (state: RootState) => state.ptManagementTable.ptTemplates,
    ) as PtTemplate[];

    const handleEditClick = async (templateId: string) => {
        if (!tenantId) {
            toast.error('Tenant not found. Please re-login.');
            return;
        }
        if (templateId === 'template-123') {
            toast.error('No Template founded');
        } else {
            setTableLoading(true);
            fetchPtTemplateDetail(tenantId, templateId)
                .then((data) => {
                    dispatch(setPtTemplateEditConfig(data));
                    dispatch(setIsAdd(false));
                    dispatch(openPtModal());
                })
                .catch(console.error)
                .finally(() => setTableLoading(false));
        }
    };

    if (loading) {
        return (
            <div className="p-8 text-center">
                <div className="mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
                <p className="mt-2 text-gray-600">Loading Pt Templates...</p>
            </div>
        );
    }

    if (!ptTemplates?.length) {
        return (
            <div className="p-8 text-center text-gray-500">
                <p>No tenants found.</p>
            </div>
        );
    }
    return (
        <div className="rounded-xl bg-white">
            <DataTable
                value={ptTemplates}
                loading={tableLoading}
                dataKey="id"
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
                <Column field="name" header="TEMPLATE NAME" />
                <Column className="text-left" field="description" header="DESCRIPTION" />
                <Column
                    field="pt_percentage_by_category"
                    header="Actions"
                    headerStyle={{ justifyItems: 'center' }}
                    body={(row: PtTemplate) => {
                        return (
                            <div
                                className="mx-auto w-fit cursor-pointer rounded-lg bg-[#2463eb] p-2 text-white hover:bg-[#2463eb]/90 disabled:opacity-60"
                                onClick={() => handleEditClick(row.id)}
                            >
                                View more
                            </div>
                        );
                    }}
                />
            </DataTable>
        </div>
    );
}
