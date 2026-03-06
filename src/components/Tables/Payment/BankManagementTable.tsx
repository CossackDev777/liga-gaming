'use client';

import React from 'react';
import { Edit2, Trash2 } from 'lucide-react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Paginator } from 'primereact/paginator';
import { Bank, BankCurrency } from '@/types/paymentTypes';
import { ToggleSwitch } from '@/components/ToggleSwitch';
import { getCountryName } from '@/utils/countryMapping';

export interface BankManagementTableProps {
    banks: Bank[];
    loading: boolean;
    currentPage: number;
    totalCount: number;
    rowsPerPage: number;
    onPageChange: (page: number, rowsPerPage: number) => void;
    onEditBank?: (bank: Bank) => void;
    onDeleteBank?: (bank: Bank) => void;
    onToggleStatus?: (bankId: string, newStatus: 'active' | 'inactive') => void;
    deletingBankId?: string | null;
}

interface TransformedBank {
    id: string;
    bankName: string;
    bankCode: string;
    countries: string[];
    currencies: string[];
    currencyDetails: BankCurrency[];
    logoUrl: string;
    status: 'active' | 'inactive' | 'deleted';
    originalBank: Bank;
}

// Helper to normalize status to lowercase for display
function normalizeStatus(status: string): 'active' | 'inactive' | 'deleted' {
    const lower = status.toLowerCase();
    if (lower === 'active') return 'active';
    if (lower === 'inactive') return 'inactive';
    if (lower === 'deleted') return 'deleted';
    return 'inactive'; // default fallback
}

function transformBankData(bank: Bank): TransformedBank {
    // Extract unique countries and currencies from the currencies array
    const countries = [...new Set(bank.currencies?.map((c) => c.country) || [])];
    const currencies = [...new Set(bank.currencies?.map((c) => c.currency) || [])];

    return {
        id: bank.bank_id,
        bankName: bank.bank_name,
        bankCode: bank.bank_code,
        countries,
        currencies,
        currencyDetails: bank.currencies || [],
        logoUrl: bank.logo_url,
        status: normalizeStatus(bank.status),
        originalBank: bank,
    };
}

export default function BankManagementTable({
    banks,
    loading,
    currentPage,
    totalCount,
    rowsPerPage,
    onPageChange,
    onEditBank,
    onDeleteBank,
    onToggleStatus,
    deletingBankId,
}: BankManagementTableProps) {
    const first = (currentPage - 1) * rowsPerPage;

    const transformedBanks = banks
        .filter((bank) => bank && bank.bank_id)
        .map((bank) => transformBankData(bank));

    const renderBankName = (row: TransformedBank) => {
        return (
            <div className="flex flex-col">
                <span className="text-sm font-medium text-gray-900">{row.bankName}</span>
                <span className="mt-1 inline-flex w-fit items-center rounded bg-[#669AC833] px-2 py-0.5 text-xs font-medium text-[#2463EB]">
                    {row.bankCode}
                </span>
            </div>
        );
    };

    const renderCountry = (row: TransformedBank) => {
        if (row.countries.length === 0) {
            return <span className="text-sm text-gray-400">-</span>;
        }
        const countryNames = row.countries.map((c) => getCountryName(c)).join(', ');
        return <span className="text-sm text-gray-900">{countryNames}</span>;
    };

    const renderCurrency = (row: TransformedBank) => {
        if (row.currencies.length === 0) {
            return <span className="text-sm text-gray-400">-</span>;
        }
        return <span className="text-sm text-gray-900">{row.currencies.join(', ')}</span>;
    };

    const renderLogo = (row: TransformedBank) => {
        return (
            <div className="flex items-center">
                <img
                    src={row.logoUrl}
                    alt={`${row.bankName} logo`}
                    className="h-6 w-6 flex-shrink-0 rounded object-cover"
                    style={{ aspectRatio: '1/1' }}
                    onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = 'https:/placehold.co/400';
                    }}
                />
            </div>
        );
    };

    const renderStatus = (row: TransformedBank) => {
        const handleToggle = (checked: boolean) => {
            onToggleStatus?.(row.id, checked ? 'active' : 'inactive');
        };

        return (
            <div className="flex items-center">
                <ToggleSwitch enabled={row.status === 'active'} onChange={handleToggle} />
            </div>
        );
    };

    const renderActions = (row: TransformedBank) => {
        const isDeleting = deletingBankId === row.id;
        const isAlreadyDeleted = row.status === 'deleted';

        return (
            <div className="flex gap-2">
                <button
                    onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        onEditBank?.(row.originalBank);
                    }}
                    disabled={isDeleting || isAlreadyDeleted}
                    className="flex items-center justify-center rounded-[7px] bg-[#2463EB] p-[6px_10px] transition-colors hover:bg-[#1d4ed8] disabled:cursor-not-allowed disabled:opacity-50"
                    title="Edit bank"
                >
                    <Edit2 size={16} className="stroke-white" />
                </button>
                <button
                    onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        if (!isAlreadyDeleted) {
                            onDeleteBank?.(row.originalBank);
                        }
                    }}
                    disabled={isDeleting || isAlreadyDeleted}
                    className="flex items-center justify-center rounded-[7px] bg-red-600 p-[6px_10px] transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                    title={isAlreadyDeleted ? 'Bank is already deleted' : 'Delete bank'}
                >
                    {isDeleting ? (
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    ) : (
                        <Trash2 size={16} className="stroke-white" />
                    )}
                </button>
            </div>
        );
    };

    if (loading) {
        return (
            <div className="p-8 text-center">
                <div className="mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
                <p className="mt-2 text-gray-600">Loading banks...</p>
            </div>
        );
    }

    if (banks.length === 0) {
        return (
            <div className="p-8 text-center text-gray-500">
                <p>No banks found.</p>
            </div>
        );
    }

    return (
        <div className="relative space-y-4">
            <div className="rounded-[15px] bg-white text-left">
                <DataTable
                    value={transformedBanks}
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
                        header="Bank Name"
                        headerClassName="py-[15px] text-left"
                        bodyClassName="py-[15px] text-left"
                        body={renderBankName}
                    />

                    <Column
                        header="Country"
                        headerClassName="py-[15px] text-left"
                        bodyClassName="py-[15px] text-left"
                        body={renderCountry}
                    />

                    <Column
                        header="Currency"
                        headerClassName="py-[15px] text-left"
                        bodyClassName="py-[15px] text-left"
                        body={renderCurrency}
                    />

                    <Column
                        header="Logo"
                        headerClassName="py-[15px] text-left"
                        bodyClassName="py-[15px] text-left"
                        body={renderLogo}
                    />

                    <Column
                        header="Status"
                        headerClassName="py-[15px] text-left"
                        bodyClassName="py-[15px] text-left"
                        body={renderStatus}
                    />

                    <Column
                        header="Actions"
                        headerClassName="py-[15px] text-left"
                        bodyClassName="py-[15px] text-left"
                        body={renderActions}
                    />
                </DataTable>
            </div>
        </div>
    );
}
