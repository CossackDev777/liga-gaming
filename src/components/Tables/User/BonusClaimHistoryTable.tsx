'use client';

import React, { useState, useEffect } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Paginator } from 'primereact/paginator';
import { BonusClaimHistory, generateMockBonusClaimHistory } from '@/data/mock/User/userTableData';

interface BonusClaimHistoryTableProps {
    userId: string;
}

interface PaginationButtonOptions {
    disabled: boolean;
    onClick: (event: React.SyntheticEvent<Element, Event>) => void;
}

interface PaginationPageOptions {
    page: number;
    currentPage: number;
    onClick: (event: React.SyntheticEvent<Element, Event>) => void;
    view: {
        startPage: number;
        endPage: number;
    };
}

export const BonusClaimHistoryTable: React.FC<BonusClaimHistoryTableProps> = ({ userId }) => {
    const [bonusHistory, setBonusHistory] = useState<BonusClaimHistory[]>([]);
    const [loading, setLoading] = useState(true);
    const [totalRecords, setTotalRecords] = useState(0);
    const [page, setPage] = useState(1);
    const [pageSize] = useState(3);

    useEffect(() => {
        const fetchBonusHistory = async () => {
            setLoading(true);
            try {
                const result = generateMockBonusClaimHistory(userId, page, pageSize);
                setBonusHistory(result.data);
                setTotalRecords(result.totalRecords);
            } catch (error) {
                console.error('Error fetching bonus history:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchBonusHistory();
    }, [userId, page, pageSize]);

    const dateTemplate = (rowData: BonusClaimHistory) => {
        const date = new Date(rowData.date);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = date.getHours();
        const minutes = String(date.getMinutes()).padStart(2, '0');
        const seconds = String(date.getSeconds()).padStart(2, '0');
        const ampm = hours >= 12 ? 'PM' : 'AM';
        const formattedHours = hours % 12 || 12;

        return `${year}-${month}-${day} ${formattedHours}:${minutes}:${seconds} ${ampm}`;
    };

    const bonusAmountTemplate = (rowData: BonusClaimHistory) => {
        return `${rowData.bonus_amount.toFixed(2)}`;
    };

    const statusTemplate = (rowData: BonusClaimHistory) => {
        const getStatusColor = (status: BonusClaimHistory['status']) => {
            switch (status) {
                case 'CLAIMED':
                    return 'text-green-600';
                case 'PENDING':
                    return 'text-yellow-600';
                case 'EXPIRED':
                    return 'text-red-600';
                case 'REJECTED':
                    return 'text-red-600';
                default:
                    return 'text-gray-600';
            }
        };

        return (
            <span className={getStatusColor(rowData.status)}>
                {rowData.status.charAt(0) + rowData.status.slice(1).toLowerCase()}
            </span>
        );
    };

    const paginationTemplate = {
        layout: 'PrevPageLink PageLinks NextPageLink',
        PrevPageLink: (options: PaginationButtonOptions) => {
            return (
                <button
                    className={`flex h-8 w-8 items-center justify-center rounded border ${
                        options.disabled
                            ? 'cursor-not-allowed border-gray-200 bg-gray-100 text-gray-400'
                            : 'border-blue-700 bg-white text-gray-700 hover:bg-gray-50'
                    }`}
                    onClick={options.onClick}
                    disabled={options.disabled}
                >
                    &lt;
                </button>
            );
        },
        NextPageLink: (options: PaginationButtonOptions) => {
            return (
                <button
                    className={`flex h-8 w-8 items-center justify-center rounded border ${
                        options.disabled
                            ? 'cursor-not-allowed border-gray-200 bg-gray-100 text-gray-400'
                            : 'border-blue-700 bg-white text-gray-700 hover:bg-gray-50'
                    }`}
                    onClick={options.onClick}
                    disabled={options.disabled}
                >
                    &gt;
                </button>
            );
        },
        PageLinks: (options: PaginationPageOptions) => {
            const totalPages = Math.ceil(totalRecords / pageSize);

            if (options.page === options.view.startPage && options.view.startPage > 0) {
                return <span className="px-1 text-gray-700">...</span>;
            }

            if (options.page === options.view.endPage && options.view.endPage < totalPages - 1) {
                return <span className="px-1 text-gray-700">...</span>;
            }

            return (
                <button
                    className={`rounded px-2 py-1 ${
                        options.page === options.currentPage
                            ? 'bg-blue-500 text-white'
                            : 'text-gray-700 hover:bg-gray-100'
                    }`}
                    onClick={options.onClick}
                >
                    {options.page + 1}
                </button>
            );
        },
    };

    return (
        <div className="rounded-[15px] whitespace-nowrap">
            <DataTable
                value={bonusHistory}
                loading={loading}
                dataKey="id"
                tableStyle={{ minWidth: '50rem' }}
                rowClassName={() => 'h-14 border-b text-left indent-5 bg-[#F9F9F9]'}
                className="custom-td-padding custom-pagination overflow-hidden rounded-[15px]"
                stripedRows
                emptyMessage="No bonus claims found"
                footer={
                    <div className="w-[100%] rounded-b-[15px] border border-t-0 border-gray-200 bg-[#F9F9F9]">
                        <div className="flex justify-end">
                            <Paginator
                                first={(page - 1) * pageSize}
                                rows={pageSize}
                                totalRecords={totalRecords}
                                onPageChange={(e) => {
                                    const newPage = Math.floor((e.first ?? 0) / e.rows) + 1;
                                    setPage(newPage);
                                }}
                                template={paginationTemplate}
                                pageLinkSize={5}
                                className="custom-paginator"
                            />
                        </div>
                    </div>
                }
            >
                <Column
                    field="date"
                    header="Date"
                    body={dateTemplate}
                    headerClassName="px-[20px] py-[15px]"
                    bodyClassName="px-[20px] py-[15px]"
                    sortable
                />
                <Column
                    field="bonus_code"
                    header="Bonus Code"
                    headerClassName="px-[20px] py-[15px]"
                    bodyClassName="px-[20px] py-[15px]"
                    sortable
                />
                <Column
                    field="bonus_amount"
                    header="Bonus Amount"
                    body={bonusAmountTemplate}
                    headerClassName="px-[20px] py-[15px]"
                    bodyClassName="px-[20px] py-[15px]"
                    sortable
                />
                <Column
                    field="status"
                    header="Status"
                    body={statusTemplate}
                    headerClassName="px-[20px] py-[15px]"
                    bodyClassName="px-[20px] py-[15px]"
                    sortable
                />
            </DataTable>
        </div>
    );
};
