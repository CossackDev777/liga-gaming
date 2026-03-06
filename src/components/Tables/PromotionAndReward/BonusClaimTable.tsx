'use client';

import React from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Paginator } from 'primereact/paginator';

import { BonusClaim, BONUS_TYPE_LABELS } from '@/types/bonusManagementTypes';
import { formatAmount, formatTimestamp, getStatusColor } from '@/utils/formatters';

export interface BonusClaimTableProps {
    claims: BonusClaim[];
    isLoading: boolean;
    currentPage: number;
    totalCount: number | undefined;
    rowsPerPage: number;
    onPageChange: (page: number, rowsPerPage: number) => void;
}

export default function BonusClaimTable({
    claims,
    isLoading,
    currentPage,
    totalCount,
    rowsPerPage,
    onPageChange,
}: BonusClaimTableProps) {
    const first = (currentPage - 1) * rowsPerPage;

    const renderUsername = (row: BonusClaim) => {
        return <span className="text-sm text-gray-900">{row.username}</span>;
    };

    const renderBonusName = (row: BonusClaim) => {
        return <span className="text-sm text-gray-900">{row.bonusName}</span>;
    };

    const renderBonusType = (row: BonusClaim) => {
        return (
            <span className="text-sm text-gray-900">
                {BONUS_TYPE_LABELS[row.bonusType] || row.bonusType}
            </span>
        );
    };

    const renderClaimedAmount = (row: BonusClaim) => {
        return (
            <span className="text-sm text-gray-900">
                {formatAmount(row.claimedAmount, row.currency)}
            </span>
        );
    };

    const renderClaimDate = (row: BonusClaim) => {
        return <span className="text-sm text-gray-900">{formatTimestamp(row.claimDate)}</span>;
    };

    const renderExpiryDate = (row: BonusClaim) => {
        return <span className="text-sm text-gray-900">{formatTimestamp(row.expiryDate)}</span>;
    };

    const renderStatus = (row: BonusClaim) => {
        return (
            <span
                className={`flex items-center justify-center gap-[10px] rounded-[5px] px-[13px] py-[5px] text-xs font-medium ${getStatusColor(
                    row.status,
                )}`}
            >
                {row.status.charAt(0).toUpperCase() + row.status.slice(1)}
            </span>
        );
    };

    if (isLoading) {
        return (
            <div className="p-8 text-center">
                <div className="mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
                <p className="mt-2 text-gray-600">Loading bonus claims...</p>
            </div>
        );
    }

    if (claims.length === 0) {
        return (
            <div className="p-8 text-center text-gray-500">
                <p>No bonus claims found.</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <div className="rounded-[15px] bg-white text-left">
                <DataTable
                    value={claims}
                    dataKey="claimId"
                    tableStyle={{ minWidth: '100rem' }}
                    rowClassName={() => 'h-14 border-b'}
                    className="custom-td-padding custom-pagination overflow-hidden rounded-[15px]"
                    footer={
                        <div className="float-right w-[100%] rounded-b-[15px] border border-t-0 border-gray-200">
                            <Paginator
                                className="float-right mr-3"
                                first={first}
                                rows={rowsPerPage}
                                totalRecords={totalCount || 0}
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
                        header="Username"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={renderUsername}
                    />

                    <Column
                        header="Bonus Name"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={renderBonusName}
                    />

                    <Column
                        header="Bonus Type"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={renderBonusType}
                    />

                    <Column
                        header="Claimed Amount"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={renderClaimedAmount}
                    />

                    <Column
                        header="Claim Date"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={renderClaimDate}
                    />

                    <Column
                        header="Expiry Date"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={renderExpiryDate}
                    />

                    <Column
                        header="Status"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={renderStatus}
                    />
                </DataTable>
            </div>
        </div>
    );
}
