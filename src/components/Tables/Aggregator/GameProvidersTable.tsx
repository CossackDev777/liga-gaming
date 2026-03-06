'use client';

import React from 'react';
import { Edit2 } from 'lucide-react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Paginator } from 'primereact/paginator';
import { GameProvider } from '@/types/gameProviderTypes';
import Image from 'next/image';

export type { GameProvider };

export interface GameProvidersTableProps {
    providers: GameProvider[];
    loading: boolean;
    currentPage: number;
    totalCount: number;
    rowsPerPage: number;
    onPageChange: (page: number, rowsPerPage: number) => void;
    onEditProvider?: (provider: GameProvider) => void;
}

export default function GameProvidersTable({
    providers,
    loading,
    currentPage,
    totalCount,
    rowsPerPage,
    onPageChange,
    onEditProvider,
}: GameProvidersTableProps) {
    const first = (currentPage - 1) * rowsPerPage;

    const renderAggregatorName = (provider: GameProvider) => (
        <span className="text-sm text-[#212121]">
            {provider.aggregator_name || provider.aggregator_id || '-'}
        </span>
    );

    const renderProviderName = (provider: GameProvider) => (
        <span className="text-sm text-[#212121]">{provider.provider_name}</span>
    );

    const renderStatus = (provider: GameProvider) => (
        <span
            className={`rounded-full px-3 py-1 text-xs font-medium ${
                provider.status === 'ACTIVE'
                    ? 'bg-[#E8F5E9] text-[#2E7D32]'
                    : 'bg-[#FFEBEE] text-[#C62828]'
            }`}
        >
            {provider.status === 'ACTIVE' ? 'Active' : 'Inactive'}
        </span>
    );

    const renderCreatedBy = (provider: GameProvider) => (
        <span className="text-sm text-[#212121]">{provider.created_by}</span>
    );

    const renderCreatedAt = (provider: GameProvider) => (
        <span className="text-sm text-[#212121]">{provider.created_at}</span>
    );

    const renderUpdatedBy = (provider: GameProvider) => (
        <span className="text-sm text-[#212121]">{provider.updated_by}</span>
    );

    const renderLastUpdated = (provider: GameProvider) => (
        <span className="text-sm text-[#212121]">{provider.updated_at}</span>
    );

    const renderActions = (provider: GameProvider) => (
        <button
            onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onEditProvider?.(provider);
            }}
            className="flex items-center justify-center rounded-[7px] bg-[#2463EB] p-[6px_10px] transition-colors hover:bg-[#1d4ed8]"
            title="Edit provider"
        >
            <Edit2 size={16} className="stroke-white" />
        </button>
    );

    if (loading) {
        return (
            <div className="p-8 text-center">
                <div className="mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
                <p className="mt-2 text-gray-600">Loading providers...</p>
            </div>
        );
    }

    // Empty state - AC5
    if (providers.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-16">
                <div className="mb-4">
                    <Image
                        src="/emptyIcon.svg"
                        alt="No providers"
                        width={120}
                        height={120}
                        className="opacity-50"
                    />
                </div>
                <h3 className="mb-2 text-lg font-medium text-[#222222]">No Providers Added Yet</h3>
                <p className="text-center text-sm text-[#757575]">
                    No providers configured. Click &apos;Add&apos; to create your first provider.
                </p>
            </div>
        );
    }

    return (
        <div className="relative space-y-4">
            <div className="rounded-[15px] bg-white text-left">
                <DataTable
                    value={providers}
                    dataKey="id"
                    tableStyle={{ minWidth: '60rem' }}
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
                        header="Aggregator Name"
                        headerClassName="py-[15px] text-left text-sm font-medium text-[#757575]"
                        bodyClassName="py-[15px] text-left"
                        body={renderAggregatorName}
                    />
                    <Column
                        header="Provider Name"
                        headerClassName="py-[15px] text-left text-sm font-medium text-[#757575]"
                        bodyClassName="py-[15px] text-left"
                        body={renderProviderName}
                    />
                    <Column
                        header="Status"
                        headerClassName="py-[15px] text-left text-sm font-medium text-[#757575]"
                        bodyClassName="py-[15px] text-left"
                        body={renderStatus}
                    />
                    <Column
                        header="Created By"
                        headerClassName="py-[15px] text-left text-sm font-medium text-[#757575]"
                        bodyClassName="py-[15px] text-left"
                        body={renderCreatedBy}
                    />
                    <Column
                        header="Created At"
                        headerClassName="py-[15px] text-left text-sm font-medium text-[#757575]"
                        bodyClassName="py-[15px] text-left"
                        body={renderCreatedAt}
                    />
                    <Column
                        header="Updated By"
                        headerClassName="py-[15px] text-left text-sm font-medium text-[#757575]"
                        bodyClassName="py-[15px] text-left"
                        body={renderUpdatedBy}
                    />
                    <Column
                        header="Last Updated"
                        headerClassName="py-[15px] text-left text-sm font-medium text-[#757575]"
                        bodyClassName="py-[15px] text-left"
                        body={renderLastUpdated}
                    />
                    <Column
                        header="Action"
                        headerClassName="py-[15px] text-left text-sm font-medium text-[#757575]"
                        bodyClassName="py-[15px] text-left"
                        body={renderActions}
                    />
                </DataTable>
            </div>
        </div>
    );
}
