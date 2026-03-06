'use client';
import React, { useState } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Edit, Wallet } from 'lucide-react';
import { Button } from '../../ui/button';
import { Paginator } from 'primereact/paginator';
import { getTenantById, fetchBalance } from '@/data/api/Tenant/tenantManagementTable';
import { useDispatch, useSelector } from 'react-redux';
import {} from '@/lib/store/slices/modalSlices/Tenant/tenantConfigurationSlice';
import {
    openModal as openBalanceModal,
    setBalanceData,
} from '@/lib/store/slices/modalSlices/Tenant/balanceModalSlice';
import { TenantFullInfoType } from '@/types/tenantTypes';
import { RootState } from '@/lib/store';

interface Props {
    loading: boolean;
    currentPage: number;
    totalCount: number;
    rowsPerPage: number;
    onPageChange: (newPage: number, rowsPerPage: number) => void;
    onTenantSettings: (tenantFullInfo: TenantFullInfoType) => void;
}

export default function TenantManagementTable({
    loading = false,
    currentPage,
    totalCount,
    rowsPerPage,
    onPageChange,
    onTenantSettings,
}: Props) {
    const dispatch = useDispatch();
    const [tableLoading, setTableLoading] = useState(false);
    const { tenants } = useSelector((state: RootState) => state.tenantManagementTable);

    const checkedItems = {
        subTenant: true,
        code: true,
        status: true,
        balance: true,
        createdAt: true,
        lastUpdated: true,
        action: true,
    };

    const handleEditClick = async (tenantId: string) => {
        const tenantFullInfo = await getTenantById(tenantId);
        if (onTenantSettings) {
            onTenantSettings(tenantFullInfo);
        }
    };

    const openTenantBalanceModal = (id: string) => {
        setTableLoading(true);
        fetchBalance(id)
            .then((data) => {
                dispatch(setBalanceData(data));
                dispatch(openBalanceModal());
            })
            .catch(console.error)
            .finally(() => setTableLoading(false));
        dispatch(openBalanceModal());
    };

    if (loading) {
        return (
            <div className="p-8 text-center">
                <div className="mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
                <p className="mt-2 text-gray-600">Loading tenants...</p>
            </div>
        );
    }

    if (tenants.length === 0) {
        return (
            <div className="p-8 text-center text-gray-500">
                <p>No tenants found.</p>
            </div>
        );
    }
    return (
        <div className="rounded-xl bg-white">
            <DataTable
                value={tenants.map((t, index) => ({ ...t, _uniqueKey: `${t.id}-${index}` }))}
                loading={tableLoading}
                dataKey="_uniqueKey"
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
                {checkedItems['subTenant'] && (
                    <Column
                        field="name"
                        header="SUB TENANT"
                        headerStyle={{ width: '200px' }}
                        body={(row) => {
                            let color = '';
                            let subTenant = '';
                            let code = '';
                            if (row.name) {
                                subTenant = row.name;
                                code = row.code ? `${row.code}` : 'unknown';
                                color = 'bg-[#f5f5f5] text-[#757575]';
                            } else {
                                subTenant = 'N/A';
                            }

                            return (
                                <span className="items-center" style={{ width: '100%' }}>
                                    <span>{subTenant}</span>
                                    {code && (
                                        <span
                                            className={`flex items-center justify-center rounded-full px-4 py-1 text-center text-sm ${color}`}
                                            style={{ width: '59px', height: '20px' }}
                                        >
                                            <span>{code}</span>
                                        </span>
                                    )}
                                </span>
                            );
                        }}
                    />
                )}
                <Column
                    field="status"
                    header="STATUS"
                    headerStyle={{ justifyItems: 'center', width: '106px' }}
                    body={(row) => (
                        <span
                            className={`flex items-center justify-center rounded-full px-4 py-1 text-center text-sm font-semibold ${row.status === 'inactive' ? 'bg-[#f5f5f5] text-[#757575]' : 'bg-[#e0f2fe] text-[#2463eb]'}`}
                        >
                            {row.status === 'inactive' ? 'Inactive' : 'Active'}
                        </span>
                    )}
                />

                {checkedItems['balance'] && (
                    <Column
                        field="balance"
                        header="BALANCE IN USD"
                        headerStyle={{ width: '300px' }}
                        body={(row) => (
                            <span className="flex w-full items-center justify-between">
                                <span>≈ USD {row.balance_usd.toFixed(2)}</span>
                                <Button
                                    className="group ml-auto cursor-pointer bg-white hover:bg-white hover:text-inherit"
                                    onClick={() => openTenantBalanceModal(row.id)}
                                >
                                    <Wallet
                                        size={20}
                                        className="stroke-[#2463EB] transition-transform duration-200 group-hover:scale-125"
                                    />
                                </Button>
                            </span>
                        )}
                    />
                )}

                {checkedItems['createdAt'] && (
                    <Column
                        field="createdAt"
                        header="CREATED AT"
                        body={(row) => {
                            const date = new Date(row.created_at * 1000);
                            return new Intl.DateTimeFormat('en-US', {
                                year: '2-digit',
                                month: '2-digit',
                                day: '2-digit',
                                hour: '2-digit',
                                minute: '2-digit',
                                hour12: false,
                            }).format(date);
                        }}
                    />
                )}
                {checkedItems['lastUpdated'] && (
                    <Column
                        field="lastUpdated"
                        header="LAST UPDATED"
                        body={(row) => {
                            const date = new Date(row.updated_at * 1000);
                            return new Intl.DateTimeFormat('en-US', {
                                year: '2-digit',
                                month: '2-digit',
                                day: '2-digit',
                                hour: '2-digit',
                                minute: '2-digit',
                                hour12: false,
                            }).format(date);
                        }}
                    />
                )}
                {checkedItems['action'] && (
                    <Column
                        header="ACTION"
                        body={(row) => (
                            <div className="flex gap-2 pl-[10px]">
                                <Button
                                    className="cursor-pointer"
                                    size="icon"
                                    variant="ghost"
                                    onClick={() => handleEditClick(row.id)}
                                >
                                    <Edit className="auto items-right flex h-4 w-4 text-[#2463EB]" />
                                    Edit
                                </Button>
                            </div>
                        )}
                    />
                )}
            </DataTable>
        </div>
    );
}
