'use client';

import React, { useState, useRef } from 'react';
import { ChevronDown } from 'lucide-react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Paginator } from 'primereact/paginator';
import { Withdrawal, DetailedWithdrawal } from '@/types/paymentTypes';
import { getWithdrawal, updateWithdrawal } from '@/data/api/Payment/withdrawalTable';
import { toast } from 'react-toastify';
import WithdrawalReportDetailRow from '@/components/Payment/depositAndWithdrawalReports/components/WithdrawalReportDetailRow';
import { formatTimestamp, formatAmount, getStatusColor } from '@/utils/formatters';

interface WithdrawalReportsTableProps {
    withdrawals: Withdrawal[];
    loading: boolean;
    currentPage: number;
    totalCount: number;
    rowsPerPage: number;
    onPageChange: (page: number, rowsPerPage: number) => void;
}

interface TransformedWithdrawal {
    id: string;
    withdrawalId: string;
    username: string;
    userTags: string[];
    amount: number;
    currency: string;
    status: string;
    createdAt: number;
    originalWithdrawal: Withdrawal;
}

function transformWithdrawalData(withdrawal: Withdrawal): TransformedWithdrawal {
    return {
        id: withdrawal.withdrawal_id,
        withdrawalId: withdrawal.withdrawal_id.split('-')[1]?.substring(0, 6) || '100012',
        username: withdrawal.username,
        userTags: withdrawal.user_tags,
        amount: withdrawal.amount,
        currency: withdrawal.currency,
        status: withdrawal.status,
        createdAt: withdrawal.created_at,
        originalWithdrawal: withdrawal,
    };
}

export default function WithdrawalReportsTable({
    withdrawals,
    loading,
    currentPage,
    totalCount,
    rowsPerPage,
    onPageChange,
}: WithdrawalReportsTableProps) {
    const [expandedRow, setExpandedRow] = useState<string | null>(null);
    const [detailedWithdrawal, setDetailedWithdrawal] = useState<DetailedWithdrawal | null>(null);
    const [loadingDetail, setLoadingDetail] = useState(false);
    const [overlayPosition, setOverlayPosition] = useState({ top: 0, left: 0 });
    const tableRef = useRef<HTMLDivElement>(null);

    const first = (currentPage - 1) * rowsPerPage;

    const transformedWithdrawals = withdrawals
        .filter((withdrawal) => withdrawal && withdrawal.withdrawal_id)
        .map((withdrawal) => transformWithdrawalData(withdrawal));

    const calculateOverlayPosition = (rowElement: HTMLElement) => {
        if (!tableRef.current || !rowElement) return { top: 0, left: 0 };

        const tableContainer = tableRef.current;
        const tableRect = tableContainer.getBoundingClientRect();
        const rowRect = rowElement.getBoundingClientRect();

        const relativeTop = rowRect.top - tableRect.top + tableContainer.scrollTop;

        return {
            top: relativeTop,
            left: 0,
        };
    };

    const renderWithdrawalId = (row: TransformedWithdrawal) => {
        return <span className="text-sm text-gray-900">{row.withdrawalId}</span>;
    };

    const renderUsername = (row: TransformedWithdrawal) => {
        return <span className="text-sm text-gray-900">{row.username}</span>;
    };

    const renderTags = (row: TransformedWithdrawal) => {
        return <span className="text-sm text-gray-900">{row.userTags.join(', ')}</span>;
    };

    const renderAmount = (row: TransformedWithdrawal) => {
        return (
            <span className="text-sm text-gray-900">{formatAmount(row.amount, row.currency)}</span>
        );
    };

    const renderStatus = (row: TransformedWithdrawal) => {
        return (
            <span
                className={`flex items-center justify-center gap-[10px] rounded-[5px] px-[13px] py-[5px] text-xs font-medium ${getStatusColor(row.status)}`}
            >
                {row.status.charAt(0).toUpperCase() + row.status.slice(1)}
            </span>
        );
    };

    const renderCreatedAt = (row: TransformedWithdrawal) => {
        return <span className="text-sm text-gray-900">{formatTimestamp(row.createdAt)}</span>;
    };

    const renderActions = (row: TransformedWithdrawal) => {
        const handleActionClick = async (e: React.MouseEvent) => {
            e.preventDefault();
            e.stopPropagation();

            const buttonElement = e.currentTarget as HTMLElement;
            const rowElement = buttonElement.closest('tr');
            if (rowElement) {
                const position = calculateOverlayPosition(rowElement);
                setOverlayPosition(position);
            }

            setLoadingDetail(true);
            try {
                const detailData = await getWithdrawal(row.id);
                setDetailedWithdrawal(detailData);
                setExpandedRow(row.id);
            } catch (error) {
                console.error('Failed to load withdrawal details:', error);
            } finally {
                setLoadingDetail(false);
            }
        };

        return (
            <div>
                <button
                    type="button"
                    onClick={handleActionClick}
                    className="ml-4 flex items-center justify-center rounded-[10px] border border-transparent bg-[#669AC833] p-1 text-[#2463EB] transition-transform hover:bg-[#c0d0dd33] hover:text-[#0051ff]"
                    disabled={loadingDetail}
                    aria-label="Expand withdrawal details"
                >
                    <ChevronDown className="h-4 w-4" />
                </button>
            </div>
        );
    };

    const handleCloseOverlay = () => {
        setExpandedRow(null);
        setDetailedWithdrawal(null);
    };

    const handleVerifyRequiredToggle = async (withdrawalId: string, currentValue: boolean) => {
        try {
            await updateWithdrawal(withdrawalId, {
                checking: !currentValue,
            });

            if (detailedWithdrawal && detailedWithdrawal.withdrawal_id === withdrawalId) {
                setDetailedWithdrawal((prev: DetailedWithdrawal | null) => ({
                    ...prev!,
                    checking: !currentValue,
                }));
            }

            toast.success(
                `Verification ${!currentValue ? 'required' : 'not required'} for withdrawal successfully updated`,
            );
        } catch (error) {
            console.error('Failed to update verification requirement:', error);
            const errorMessage =
                error instanceof Error
                    ? error.message
                    : 'Failed to update verification requirement';
            toast.error(errorMessage);
        }
    };

    if (loading) {
        return (
            <div className="p-8 text-center">
                <div className="mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
                <p className="mt-2 text-gray-600">Loading withdrawal reports...</p>
            </div>
        );
    }

    if (withdrawals.length === 0) {
        return (
            <div className="p-8 text-center text-gray-500">
                <p>No withdrawal reports found.</p>
            </div>
        );
    }

    return (
        <div className="relative space-y-4" ref={tableRef}>
            <div className="rounded-[15px] bg-white text-left">
                <DataTable
                    value={transformedWithdrawals}
                    dataKey="id"
                    tableStyle={{ minWidth: '70rem' }}
                    rowClassName={(row) =>
                        expandedRow === row.id ? 'h-14 border-b bg-green-50' : 'h-14 border-b'
                    }
                    className="custom-td-padding custom-pagination overflow-hidden rounded-[15px]"
                    footer={
                        <div className="flex justify-end rounded-b-[15px] border-t border-gray-200 p-3">
                            <Paginator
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
                        header="Withdrawal ID"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={renderWithdrawalId}
                    />

                    <Column
                        header="Username"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={renderUsername}
                    />

                    <Column
                        header="Tags"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={renderTags}
                    />

                    <Column
                        header="Amount"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={renderAmount}
                    />

                    <Column
                        header="Status"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={renderStatus}
                    />

                    <Column
                        header="Created At"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={renderCreatedAt}
                    />

                    <Column
                        header=""
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={renderActions}
                    />
                </DataTable>
            </div>

            {expandedRow && detailedWithdrawal && (
                <div
                    className="absolute z-50 rounded-lg border border-gray-300 bg-white shadow-2xl"
                    style={{
                        top: overlayPosition.top,
                        left: 0,
                        right: 0,
                        maxHeight: '80vh',
                        overflow: 'auto',
                    }}
                >
                    <WithdrawalReportDetailRow
                        withdrawal={detailedWithdrawal}
                        onClose={handleCloseOverlay}
                        onVerifyToggle={handleVerifyRequiredToggle}
                    />
                </div>
            )}
        </div>
    );
}
