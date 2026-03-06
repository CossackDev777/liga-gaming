'use client';

import React from 'react';
import { DataTable, DataTableSortEvent } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Paginator } from 'primereact/paginator';
import { BankAccount } from '@/types/paymentTypes';

interface BankBookRecordTableProps {
    accounts: BankAccount[];
    loading?: boolean;
    currentPage: number;
    totalCount: number;
    rowsPerPage: number;
    tenantId: string;
    searchTerm: string;
    sortBy: string;
    sortOrder: 'asc' | 'desc';
    onPageChange: (newPage: number, rowsPerPage: number) => void;
    onSortChange: (sortBy: string, sortOrder: 'asc' | 'desc') => void;
    onAccountClick?: (account: BankAccount) => void;
}

interface TransformedAccount {
    id: string;
    accountName: string;
    logoUrl: string | null;
    currentBalance: number;
    currency: string;
    accountType: 'bank' | 'gateway';
    originalAccount: BankAccount;
}

function transformAccountData(account: BankAccount): TransformedAccount {
    return {
        id: account.account_id,
        accountName: account.account_name,
        logoUrl: account.logo_url ?? null,
        currentBalance: account.current_balance,
        currency: account.currency,
        accountType: account.account_type,
        originalAccount: account,
    };
}

export default function BankBookRecordTable({
    accounts = [],
    loading = false,
    currentPage,
    totalCount,
    rowsPerPage,
    searchTerm,
    sortBy,
    sortOrder,
    onPageChange,
    onSortChange,
    onAccountClick,
}: BankBookRecordTableProps) {
    const first = (currentPage - 1) * rowsPerPage;

    // Filter accounts based on search term
    const filteredAccounts = accounts.filter((account) => {
        if (!searchTerm || searchTerm.length < 3) return true;

        const searchLower = searchTerm.toLowerCase();
        return (
            account.account_name.toLowerCase().includes(searchLower) ||
            account.currency.toLowerCase().includes(searchLower) ||
            account.account_id.toLowerCase().includes(searchLower)
        );
    });

    // Sort accounts
    const sortedAccounts = [...filteredAccounts].sort((a, b) => {
        let aValue: string | number;
        let bValue: string | number;

        switch (sortBy) {
            case 'current_balance':
                aValue = a.current_balance;
                bValue = b.current_balance;
                break;
            case 'account_name':
                aValue = a.account_name.toLowerCase();
                bValue = b.account_name.toLowerCase();
                break;
            default:
                aValue = a.current_balance;
                bValue = b.current_balance;
        }

        if (sortOrder === 'asc') {
            return aValue > bValue ? 1 : -1;
        } else {
            return aValue < bValue ? 1 : -1;
        }
    });

    const transformedAccounts = sortedAccounts.map((account) => transformAccountData(account));

    const handleSort = (event: DataTableSortEvent) => {
        onSortChange(event.sortField as string, event.sortOrder === 1 ? 'asc' : 'desc');
    };

    const renderLogo = (row: TransformedAccount) => {
        return (
            <div className="flex cursor-default justify-center">
                {row.logoUrl ? (
                    <img
                        src={row.logoUrl}
                        alt={`${row.accountName} logo`}
                        className="h-8 w-8 cursor-default rounded object-contain"
                    />
                ) : (
                    <div
                        className="flex h-8 w-8 cursor-default items-center justify-center rounded bg-gray-200"
                        style={{
                            color: '#616161',
                            fontSize: '13px',
                            fontWeight: 500,
                        }}
                    >
                        {row.accountType === 'bank' ? 'B' : 'G'}
                    </div>
                )}
            </div>
        );
    };

    const renderAccountName = (row: TransformedAccount) => {
        const handleClick = () => {
            if (onAccountClick) {
                onAccountClick(row.originalAccount);
            }
        };

        return (
            <div className="flex flex-col items-center">
                <button
                    onClick={handleClick}
                    className="cursor-pointer text-center transition-all duration-200 ease-in-out hover:underline hover:decoration-[#2463EB]"
                    style={{
                        color: '#616161',
                        fontSize: '13px',
                        fontWeight: 500,
                        lineHeight: 'normal',
                    }}
                >
                    {row.accountName}
                </button>
            </div>
        );
    };

    const renderCurrentBalance = (row: TransformedAccount) => {
        const formatCurrency = (amount: number, currency: string) => {
            const formatted = Math.abs(amount).toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
            });

            return `${currency} ${formatted}`;
        };

        return (
            <div className="text-center">
                <span
                    style={{
                        color: '#616161',
                        fontSize: '13px',
                        fontWeight: 500,
                        lineHeight: 'normal',
                    }}
                >
                    {formatCurrency(row.currentBalance, row.currency)}
                </span>
            </div>
        );
    };

    if (loading) {
        return (
            <div className="p-8 text-center">
                <div className="mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
                <p className="mt-2 text-gray-600">Loading accounts...</p>
            </div>
        );
    }

    if (accounts.length === 0) {
        return (
            <div className="p-8 text-center text-gray-500">
                <p>No bank accounts or gateways found.</p>
            </div>
        );
    }

    return (
        <div className="rounded-[15px] bg-white">
            <DataTable
                value={transformedAccounts}
                dataKey="id"
                tableStyle={{ minWidth: '50rem' }}
                rowClassName={() => 'h-14 border-b'}
                className="bankbook-table custom-td-padding custom-pagination overflow-hidden rounded-[15px]"
                sortField={sortBy}
                sortOrder={sortOrder === 'asc' ? 1 : -1}
                onSort={handleSort}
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
                    header="Logo"
                    headerClassName="py-[15px] !text-[#616161] font-medium !text-right"
                    bodyClassName="py-[15px] text-center"
                    body={renderLogo}
                />

                <Column
                    field="accountName"
                    header="Account Name"
                    headerClassName="py-[15px] !text-[#616161] font-medium text-center"
                    bodyClassName="py-[15px] text-center"
                    body={renderAccountName}
                />

                <Column
                    field="currentBalance"
                    header="Current Balance"
                    sortable
                    headerClassName="py-[15px] !text-[#616161] font-medium text-center"
                    bodyClassName="py-[15px] text-center"
                    body={renderCurrentBalance}
                />
            </DataTable>
        </div>
    );
}
