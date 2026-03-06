'use client';

import React, { useState } from 'react';
import { Edit2 } from 'lucide-react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Paginator } from 'primereact/paginator';
import { MerchantBankAccount, Bank } from '@/types/paymentTypes';
import { formatAmount, getStatusColor } from '@/utils/formatters';
import QrCodePreviewModal from '@/components/Modal/Payment/qrCodePreviewModal';

export interface BankConfigTableProps {
    tenantId: string | null;
    accounts: MerchantBankAccount[];
    loading: boolean;
    currentPage: number;
    totalCount: number;
    rowsPerPage: number;
    banks?: Bank[];
    onPageChange: (page: number, rowsPerPage: number) => void;
    onEditAccount?: (account: MerchantBankAccount) => void;
    onDeleteAccount?: (accountId: string) => void;
}

interface TransformedAccount {
    id: string;
    bankId: string;
    bankName: string;
    bankCode: string;
    accountName: string;
    accountNumber: string;
    type: 'deposit' | 'withdrawal';
    currency: string;
    status: 'active' | 'closed' | 'capped';
    dailyLimit: number;
    monthlyLimit: number;
    dailyDeposited: number;
    monthlyDeposited: number;
    qrEnabled: boolean;
    qrUrl?: string;
    originalAccount: MerchantBankAccount;
}

function transformAccountData(account: MerchantBankAccount): TransformedAccount {
    // Normalize status to lowercase
    const normalizedStatus = (account.status?.toLowerCase() || 'active') as
        | 'active'
        | 'closed'
        | 'capped';

    // Normalize type to lowercase
    const normalizedType = (account.type?.toLowerCase() || 'deposit') as 'deposit' | 'withdrawal';

    return {
        id: account.account_id,
        bankId: account.bank_id,
        bankName: account.bank_name || '',
        bankCode: account.bank_code || '',
        accountName: account.account_name,
        accountNumber: account.account_number,
        type: normalizedType,
        currency: account.currency || '',
        status: normalizedStatus,
        dailyLimit: Number(account.daily_limit) || 0,
        monthlyLimit: Number(account.monthly_limit) || 0,
        dailyDeposited: Number(account.daily_deposited) || 0,
        monthlyDeposited: Number(account.monthly_deposited) || 0,
        qrEnabled: account.qr_code?.enabled || false,
        qrUrl: account.qr_code?.qr_url,
        originalAccount: account,
    };
}

export default function BankConfigurationTable({
    accounts,
    loading,
    currentPage,
    totalCount,
    rowsPerPage,
    banks = [],
    onPageChange,
    onEditAccount,
}: BankConfigTableProps) {
    const first = (currentPage - 1) * rowsPerPage;
    const [qrModalOpen, setQrModalOpen] = useState(false);
    const [selectedQr, setSelectedQr] = useState<{ url: string; accountName: string } | null>(null);

    // Create a lookup map for bank currencies
    const bankCurrencyMap = React.useMemo(() => {
        const map = new Map<string, string[]>();
        banks.forEach((bank) => {
            // Get active currencies from the bank
            const activeCurrencies =
                bank.currencies
                    ?.filter((c) => c.status === 'active' || c.status === 'ACTIVE')
                    .map((c) => c.currency) || [];
            if (activeCurrencies.length > 0) {
                map.set(bank.bank_id, activeCurrencies);
            }
        });
        return map;
    }, [banks]);

    const transformedAccounts = accounts
        .filter((account) => account && account.account_id)
        .map((account) => {
            const transformed = transformAccountData(account);
            // Look up currency from bank if not provided by API
            if (!transformed.currency && account.bank_id) {
                const bankCurrencies = bankCurrencyMap.get(account.bank_id) || [];
                // Use first currency for display/calculations, store all for reference
                transformed.currency = bankCurrencies[0] || '';
            }
            return transformed;
        });

    const renderBankName = (row: TransformedAccount) => {
        return (
            <div className="flex flex-col">
                <span className="text-sm font-medium text-gray-900">{row.bankName}</span>
                <span className="mt-1 inline-flex w-fit items-center rounded bg-[#669AC833] px-2 py-0.5 text-xs font-medium text-[#2463EB]">
                    {row.bankCode}
                </span>
            </div>
        );
    };

    const renderAccountName = (row: TransformedAccount) => {
        return <span className="text-sm text-gray-900">{row.accountName}</span>;
    };

    const renderAccountNumber = (row: TransformedAccount) => {
        return <span className="text-sm text-gray-900">{row.accountNumber}</span>;
    };

    const renderType = (row: TransformedAccount) => {
        const displayType = row.type.charAt(0).toUpperCase() + row.type.slice(1).toLowerCase();
        const isDeposit = row.type.toLowerCase() === 'deposit';
        return (
            <span
                className={`inline-flex items-center rounded px-2 py-1 text-xs font-medium ${
                    isDeposit ? 'bg-green-100 text-green-800' : 'bg-orange-100 text-orange-800'
                }`}
            >
                {displayType}
            </span>
        );
    };

    const renderCurrency = (row: TransformedAccount) => {
        if (!row.currency) {
            return <span className="text-sm text-gray-400">-</span>;
        }
        return <span className="text-sm text-gray-900">{row.currency}</span>;
    };

    const renderStatus = (row: TransformedAccount) => {
        const statusMap: Record<string, string> = {
            active: 'approved',
            capped: 'pending',
            closed: 'rejected',
        };

        const mappedStatus = statusMap[row.status] || row.status;

        return (
            <span
                className={`flex items-center justify-center gap-[10px] rounded-[5px] px-[13px] py-[5px] text-xs font-medium ${getStatusColor(
                    mappedStatus,
                )}`}
            >
                {row.status.charAt(0).toUpperCase() + row.status.slice(1)}
            </span>
        );
    };

    const renderLimits = (row: TransformedAccount) => {
        const dailyLimit = Number(row.dailyLimit) || 0;
        const monthlyLimit = Number(row.monthlyLimit) || 0;

        return (
            <span className="text-sm text-gray-900">
                {formatAmount(dailyLimit, row.currency)} /{' '}
                {formatAmount(monthlyLimit, row.currency)}
            </span>
        );
    };

    const renderDeposited = (row: TransformedAccount) => {
        const dailyDeposited = Number(row.dailyDeposited) || 0;
        const monthlyDeposited = Number(row.monthlyDeposited) || 0;
        const dailyLimit = Number(row.dailyLimit) || 1; // avoid division by zero
        const monthlyLimit = Number(row.monthlyLimit) || 1;

        const dailyPercentage = dailyLimit > 0 ? (dailyDeposited / dailyLimit) * 100 : 0;
        const monthlyPercentage = monthlyLimit > 0 ? (monthlyDeposited / monthlyLimit) * 100 : 0;

        return (
            <div className="flex flex-col">
                <span className="text-sm text-gray-900">
                    {formatAmount(dailyDeposited, row.currency)} /{' '}
                    {formatAmount(monthlyDeposited, row.currency)}
                </span>
                {(dailyPercentage > 80 || monthlyPercentage > 80) && (
                    <span className="mt-1 text-xs text-red-600">
                        {dailyPercentage > 80
                            ? `Daily: ${dailyPercentage.toFixed(0)}%`
                            : `Monthly: ${monthlyPercentage.toFixed(0)}%`}
                    </span>
                )}
            </div>
        );
    };

    const renderQrCode = (row: TransformedAccount) => {
        if (!row.qrEnabled || !row.qrUrl) {
            return <span className="text-sm text-gray-400">N/A</span>;
        }

        const handleViewQr = (e: React.MouseEvent) => {
            e.preventDefault();
            e.stopPropagation();
            setSelectedQr({
                url: row.qrUrl!,
                accountName: row.accountName,
            });
            setQrModalOpen(true);
        };

        return (
            <button
                onClick={handleViewQr}
                className="text-sm text-[#2463EB] underline hover:text-[#1d4ed8]"
            >
                View
            </button>
        );
    };

    const renderActions = (row: TransformedAccount) => {
        const handleEdit = (e: React.MouseEvent) => {
            e.preventDefault();
            e.stopPropagation();
            onEditAccount?.(row.originalAccount);
        };

        return (
            <div className="flex justify-center gap-2">
                <button
                    onClick={handleEdit}
                    className="flex items-center justify-center rounded-[7px] bg-[#2463EB] p-[6px_10px] transition-colors hover:bg-[#1d4ed8]"
                    title="Edit account"
                >
                    <Edit2 size={16} className="stroke-white" />
                </button>
            </div>
        );
    };

    if (loading) {
        return (
            <div className="p-8 text-center">
                <div className="mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
                <p className="mt-2 text-gray-600">Loading bank accounts...</p>
            </div>
        );
    }

    if (accounts.length === 0) {
        return (
            <div className="p-8 text-center text-gray-500">
                <p>No bank accounts found.</p>
            </div>
        );
    }

    return (
        <div className="relative space-y-4">
            <div className="rounded-[15px] bg-white text-left">
                <DataTable
                    value={transformedAccounts}
                    dataKey="id"
                    tableStyle={{ minWidth: '100rem' }}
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
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={renderBankName}
                    />

                    <Column
                        header="Account Name"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={renderAccountName}
                    />

                    <Column
                        header="Account Number"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={renderAccountNumber}
                    />

                    <Column
                        header="Type"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={renderType}
                    />

                    <Column
                        header="Currency"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={renderCurrency}
                    />

                    <Column
                        header="Status"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={renderStatus}
                    />

                    <Column
                        header="Daily/Monthly Max"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={renderLimits}
                    />

                    <Column
                        header="Daily/Monthly Deposited"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={renderDeposited}
                    />

                    <Column
                        header="QR Code"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={renderQrCode}
                    />

                    <Column
                        header="Actions"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={renderActions}
                    />
                </DataTable>
            </div>
            <QrCodePreviewModal
                isOpen={qrModalOpen}
                onClose={() => {
                    setQrModalOpen(false);
                    setSelectedQr(null);
                }}
                qrUrl={selectedQr?.url || ''}
                accountName={selectedQr?.accountName}
            />
        </div>
    );
}
