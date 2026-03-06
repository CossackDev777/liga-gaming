'use client';

import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Edit, Eye, Check, X } from 'lucide-react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Paginator } from 'primereact/paginator';
import { Deposit, DetailedDeposit } from '@/types/paymentTypes';
import { getDeposit } from '@/data/api/Payment/depositTable';
import { useDispatch } from 'react-redux';
import DepositReportDetailRow from '@/components/Payment/depositAndWithdrawalReports/components/DepositReportDetailRow';
import ViewColumnOption from '@/components/ViewOption/viewColumnOption';
import { openModal as openEditModal } from '@/lib/store/slices/modalSlices/Payment/editDepositModalSlice';
import {
    formatAmount,
    getStatusColor,
    formatTransactionType,
    formatTransactionId,
    formatUserTags,
} from '@/utils/formatters';

const columns = [
    { key: 'depositId', label: 'Deposit ID' },
    { key: 'username', label: 'Username' },
    { key: 'userTags', label: 'User Tags' },
    { key: 'depositType', label: 'Deposit Type' },
    { key: 'amount', label: 'Amount' },
    { key: 'status', label: 'Status' },
    { key: 'hasBonus', label: 'Has Bonus' },
    { key: 'actions', label: 'Action' },
    { key: 'eye', label: '' },
];

interface DepositReportsTableProps {
    deposits: Deposit[];
    loading: boolean;
    currentPage: number;
    totalCount: number;
    rowsPerPage: number;
    onPageChange: (page: number, rowsPerPage: number) => void;
}

interface TransformedDeposit {
    id: string;
    depositId: string;
    username: string;
    userTags: string[];
    depositType: string;
    amount: number;
    currency: string;
    status: string;
    hasBonus: boolean;
    createdAt: number;
    originalDeposit: Deposit;
}

function transformDepositData(deposit: Deposit): TransformedDeposit {
    return {
        id: deposit.deposit_id,
        depositId: formatTransactionId(deposit.deposit_id),
        username: deposit.username,
        userTags: deposit.user_tags,
        depositType: deposit.deposit_type,
        amount: deposit.amount,
        currency: deposit.currency,
        status: deposit.status,
        hasBonus: deposit.has_bonus,
        createdAt: deposit.created_at,
        originalDeposit: deposit,
    };
}

export default function DepositReportsTable({
    deposits,
    loading,
    currentPage,
    totalCount,
    rowsPerPage,
    onPageChange,
}: DepositReportsTableProps) {
    const dispatch = useDispatch();
    const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>(
        Object.fromEntries(columns.map((col) => [col.key, true])),
    );
    const [showDropdown, setShowDropdown] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const [expandedRow, setExpandedRow] = useState<string | null>(null);
    const [detailedDeposit, setDetailedDeposit] = useState<DetailedDeposit | null>(null);
    const [loadingDetail, setLoadingDetail] = useState(false);
    const [overlayPosition, setOverlayPosition] = useState({ top: 0, left: 0 });
    const tableRef = useRef<HTMLDivElement>(null);

    const first = (currentPage - 1) * rowsPerPage;

    const transformedDeposits = deposits
        .filter((deposit) => deposit && deposit.deposit_id)
        .map((deposit) => transformDepositData(deposit));

    const toggleOption = (key: string) => {
        setCheckedItems((prev) => ({
            ...prev,
            [key]: !prev[key],
        }));
    };

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setShowDropdown(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const TableEyeOptions = () => (
        <div className="relative inline-block" ref={dropdownRef}>
            <button onClick={() => setShowDropdown((prev) => !prev)}>
                <Eye className="mx-auto h-4 w-4 text-[#2463EB]" />
            </button>
            {showDropdown && (
                <ViewColumnOption
                    options={columns}
                    checkedItems={checkedItems}
                    onToggle={toggleOption}
                />
            )}
        </div>
    );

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

    const renderDepositId = (row: TransformedDeposit) => {
        return <span className="text-sm text-gray-900">{row.depositId}</span>;
    };

    const renderUsername = (row: TransformedDeposit) => {
        return <span className="text-sm text-gray-900">{row.username}</span>;
    };

    const renderUserTags = (row: TransformedDeposit) => {
        return <span className="text-sm text-gray-900">{formatUserTags(row.userTags)}</span>;
    };

    const renderDepositType = (row: TransformedDeposit) => {
        return (
            <span className="text-sm text-gray-900">{formatTransactionType(row.depositType)}</span>
        );
    };

    const renderAmount = (row: TransformedDeposit) => {
        return (
            <span className="text-sm text-gray-900">{formatAmount(row.amount, row.currency)}</span>
        );
    };

    const renderStatus = (row: TransformedDeposit) => {
        return (
            <span
                className={`flex items-center justify-center gap-[10px] rounded-[5px] px-[13px] py-[5px] text-xs font-medium ${getStatusColor(row.status)}`}
            >
                {row.status.charAt(0).toUpperCase() + row.status.slice(1)}
            </span>
        );
    };

    const renderHasBonus = (row: TransformedDeposit) => {
        return (
            <div className="flex items-center justify-center">
                {row.hasBonus ? (
                    <Check className="h-5 w-5 text-green-600" />
                ) : (
                    <X className="h-5 w-5 text-red-600" />
                )}
            </div>
        );
    };

    const renderActions = (row: TransformedDeposit) => {
        const handleEditClick = async (e: React.MouseEvent) => {
            e.preventDefault();
            e.stopPropagation();

            try {
                const detailedData = await getDeposit(row.id);

                dispatch(
                    openEditModal({
                        depositId: row.id,
                        currentStatus: row.status,
                        currentRemark: detailedData.remark || '',
                    }),
                );
            } catch (error) {
                console.error('Failed to load deposit details:', error);
                dispatch(
                    openEditModal({
                        depositId: row.id,
                        currentStatus: row.status,
                        currentRemark: '',
                    }),
                );
            }
        };

        return (
            <div className="flex items-center justify-center">
                <button
                    type="button"
                    onClick={handleEditClick}
                    className="flex items-center justify-center rounded-[7px] bg-[#2463EB] p-[6px_10px] transition-colors hover:bg-[#1d4ed8]"
                    title="Edit Deposit"
                >
                    <Edit size={16} className="stroke-white" />
                </button>
            </div>
        );
    };

    const renderEye = (row: TransformedDeposit) => {
        const handleEyeClick = async (e: React.MouseEvent) => {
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
                const detailData = await getDeposit(row.id);
                setDetailedDeposit(detailData);
                setExpandedRow(row.id);
            } catch (error) {
                console.error('Failed to load deposit details:', error);
            } finally {
                setLoadingDetail(false);
            }
        };

        return (
            <div>
                <button
                    type="button"
                    onClick={handleEyeClick}
                    className="ml-4 flex items-center justify-center rounded-[10px] border border-transparent bg-[#669AC833] p-1 text-[#2463EB] transition-transform hover:bg-[#c0d0dd33] hover:text-[#0051ff]"
                    disabled={loadingDetail}
                >
                    <ChevronDown className="h-4 w-4" />
                </button>
            </div>
        );
    };

    const handleCloseOverlay = () => {
        setExpandedRow(null);
        setDetailedDeposit(null);
    };

    if (loading) {
        return (
            <div className="p-8 text-center">
                <div className="mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
                <p className="mt-2 text-gray-600">Loading deposit reports...</p>
            </div>
        );
    }

    if (deposits.length === 0) {
        return (
            <div className="p-8 text-center text-gray-500">
                <p>No deposit reports found.</p>
            </div>
        );
    }

    return (
        <div className="relative space-y-4" ref={tableRef}>
            <div className="rounded-[15px] bg-white text-left">
                <DataTable
                    value={transformedDeposits}
                    dataKey="id"
                    tableStyle={{ minWidth: '80rem' }}
                    rowClassName={(row) =>
                        expandedRow === row.id ? 'h-14 border-b bg-green-50' : 'h-14 border-b'
                    }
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
                    {checkedItems.depositId && (
                        <Column
                            header="Deposit ID"
                            headerClassName="py-[15px]"
                            bodyClassName="py-[15px]"
                            body={renderDepositId}
                        />
                    )}

                    {checkedItems.username && (
                        <Column
                            header="Username"
                            headerClassName="py-[15px]"
                            bodyClassName="py-[15px]"
                            body={renderUsername}
                        />
                    )}

                    {checkedItems.userTags && (
                        <Column
                            header="User Tags"
                            headerClassName="py-[15px]"
                            bodyClassName="py-[15px]"
                            body={renderUserTags}
                        />
                    )}

                    {checkedItems.depositType && (
                        <Column
                            header="Deposit Type"
                            headerClassName="py-[15px]"
                            bodyClassName="py-[15px]"
                            body={renderDepositType}
                        />
                    )}

                    {checkedItems.amount && (
                        <Column
                            header="Amount"
                            headerClassName="py-[15px]"
                            bodyClassName="py-[15px]"
                            body={renderAmount}
                        />
                    )}

                    {checkedItems.status && (
                        <Column
                            header="Status"
                            headerClassName="py-[15px]"
                            bodyClassName="py-[15px]"
                            body={renderStatus}
                        />
                    )}

                    {checkedItems.hasBonus && (
                        <Column
                            header="Has Bonus"
                            headerClassName="py-[15px]"
                            bodyClassName="py-[15px]"
                            body={renderHasBonus}
                        />
                    )}

                    {checkedItems.actions && (
                        <Column
                            header="Action"
                            headerClassName="py-[15px] text-center"
                            bodyClassName="py-[15px]"
                            body={renderActions}
                        />
                    )}

                    {checkedItems.eye && (
                        <Column
                            header={<TableEyeOptions />}
                            headerClassName="text-center py-[15px]"
                            bodyClassName="py-[15px]"
                            body={renderEye}
                        />
                    )}
                </DataTable>
            </div>

            {expandedRow && detailedDeposit && (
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
                    <DepositReportDetailRow
                        deposit={detailedDeposit}
                        onClose={handleCloseOverlay}
                    />
                </div>
            )}
        </div>
    );
}
