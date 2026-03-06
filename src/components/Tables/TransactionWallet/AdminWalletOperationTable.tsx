'use client';

import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Paginator, PaginatorPageChangeEvent } from 'primereact/paginator';
import { formatDateTime, formatNumber } from '@/utils/textFormattingUtil';
import { AdminWalletTransfer } from '@/types/adminWalletOperationTypes';
import TableEyeOptions from './TableEyeOptions';
import { useTableColumnVisibility } from '@/lib/useTableColumnVisibility';
import { useTranslations } from 'next-intl';

interface AdminWalletOperationTableProps {
    transactions: AdminWalletTransfer[];
    totalRecords: number;
    loading: boolean;
    page: number;
    pageSize: number;
    onPageChange: (page: number, pageSize: number) => void;
}

const AdminWalletOperationTable = ({
    transactions,
    totalRecords,
    loading,
    page,
    pageSize,
    onPageChange,
}: AdminWalletOperationTableProps) => {
    const t = useTranslations('AdminWalletOperation.Table');
    const wordT = useTranslations('AdminWalletOperation.SpecialWords');

    const columns = [
        { key: 'tenant_name', label: t('tenantName') },
        { key: 'direction', label: t('type') },
        { key: 'admin_name', label: t('adminName') },
        { key: 'amount', label: t('amountAndCurrency') },
        { key: 'balance', label: t('balanceBeforeAfter') },
        { key: 'created_by', label: t('createdBy') },
        { key: 'created_at', label: t('createdAt') },
    ];

    const {
        checkedItems,
        showDropdown,
        setShowDropdown,
        dropdownRef,
        getColumnLabel,
        toggleOption,
        getDisabledItems,
    } = useTableColumnVisibility(columns);

    const handlePageChange = (e: PaginatorPageChangeEvent) => {
        onPageChange(e.page + 1, e.rows);
    };

    const renderDirection = (direction: string) => {
        const map: Record<string, { label: string; color: string; bg: string }> = {
            TENANT_TO_ADMIN: {
                label: wordT('Direction.tenantToAdmin'),
                color: 'text-green-600',
                bg: 'bg-green-600/20',
            },
            ADMIN_TO_TENANT: {
                label: wordT('Direction.adminToTenant'),
                color: 'text-blue-600',
                bg: 'bg-blue-600/20',
            },
        };
        const { label, color, bg } = map[direction] || {
            label: direction,
            color: 'text-gray-600',
            bg: 'bg-gray-400/20',
        };
        return (
            <span
                className={`inline-block rounded px-3 py-1.5 text-center text-xs font-medium ${color} ${bg}`}
            >
                {label}
            </span>
        );
    };

    if (loading) {
        return (
            <div className="p-8 text-center">
                <div className="mx-auto size-8 animate-spin rounded-full border-b-2 border-blue-600" />
                <p className="mt-2 text-gray-600">{t('loading')}</p>
            </div>
        );
    }

    if (transactions.length === 0) {
        return (
            <div className="p-8 text-center text-gray-500">
                <p>{t('empty')}</p>
            </div>
        );
    }

    return (
        <DataTable
            value={transactions}
            loading={loading}
            className="custom-pagination custom-td-padding overflow-hidden rounded-t-[15px]"
            rowClassName={() => 'h-14'}
            footer={
                <div className="float-right w-full rounded-b-[15px] border border-t-0 border-gray-200">
                    <Paginator
                        className="float-right mr-3"
                        first={(page - 1) * pageSize}
                        rows={pageSize}
                        totalRecords={totalRecords}
                        rowsPerPageOptions={[5, 10, 25]}
                        template="PrevPageLink PageLinks NextPageLink RowsPerPageDropdown"
                        pageLinkSize={3}
                        onPageChange={handlePageChange}
                    />
                </div>
            }
        >
            {checkedItems.tenant_name && (
                <Column
                    key="tenant_name"
                    field="tenant_name"
                    header={getColumnLabel('tenant_name')}
                />
            )}
            {checkedItems.direction && (
                <Column
                    key="direction"
                    field="direction"
                    header={getColumnLabel('direction')}
                    body={(rowData: AdminWalletTransfer) => renderDirection(rowData.direction)}
                />
            )}
            {checkedItems.admin_name && (
                <Column key="admin_name" field="admin_name" header={getColumnLabel('admin_name')} />
            )}
            {checkedItems.amount && (
                <Column
                    key="amount"
                    field="amount"
                    header={getColumnLabel('amount')}
                    body={(rowData: AdminWalletTransfer) =>
                        `${formatNumber(rowData.amount, 2, 2)} ${rowData.currency}`
                    }
                />
            )}
            {checkedItems.balance && (
                <Column
                    key="balance"
                    header={getColumnLabel('balance')}
                    body={(rowData: AdminWalletTransfer) =>
                        `${rowData.currency} ${formatNumber(rowData.balance_before, 2, 2)} / ${rowData.currency} ${formatNumber(rowData.balance_after, 2, 2)}`
                    }
                />
            )}
            {checkedItems.created_by && (
                <Column key="created_by" field="created_by" header={getColumnLabel('created_by')} />
            )}
            {checkedItems.created_at && (
                <Column
                    key="created_at"
                    field="created_at"
                    header={getColumnLabel('created_at')}
                    body={(rowData: AdminWalletTransfer) => formatDateTime(rowData.created_at)}
                />
            )}

            <Column
                key="__eye"
                header={
                    <TableEyeOptions
                        columns={columns}
                        checkedItems={checkedItems}
                        showDropdown={showDropdown}
                        dropdownRef={dropdownRef}
                        onToggleDropdown={() => setShowDropdown((prev: boolean) => !prev)}
                        onToggleOption={toggleOption}
                        disabledItems={getDisabledItems()}
                    />
                }
            />
        </DataTable>
    );
};

export default AdminWalletOperationTable;
