'use client';

import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Paginator, PaginatorPageChangeEvent } from 'primereact/paginator';
import { useCallback, useEffect, useState } from 'react';
import { formatDateTime, formatNumber } from '@/utils/textFormattingUtil';
import { WalletAdjustmentFilterState } from '../../Sheet/walletAdjustment/walletAdjustmentFilterPanel';
import { fetchAdjustments } from '@/data/api/TransactionWallet/walletAdjustments';
import { Adjustment } from '@/types/walletAdjustmentsTypes';
import { useTableColumnVisibility } from '@/lib/useTableColumnVisibility';
import TableEyeOptions from './TableEyeOptions';
import { useTranslations } from 'next-intl';
import { toast } from 'react-toastify';

const WalletAdjustmentTable = ({
    searchTerm,
    filters,
}: {
    searchTerm: string;
    filters: WalletAdjustmentFilterState;
}) => {
    const t = useTranslations('WalletAdjustment.Table');
    const wordT = useTranslations('WalletAdjustment.SpecialWords');

    const [adjustments, setAdjustments] = useState<Adjustment[]>([]);
    const [totalRecords, setTotalRecords] = useState(0);
    const [loading, setLoading] = useState(false);
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    const columns = [
        { key: 'transaction_id', label: t('transactionId') },
        { key: 'username', label: t('username') },
        { key: 'type', label: t('type') },
        { key: 'amount', label: t('amountAndCurrency') },
        { key: 'wallet_type', label: t('walletType') },
        { key: 'balance', label: t('balanceBeforeAfter') },
        { key: 'reason', label: t('reason') },
        { key: 'reference', label: t('reference') },
        { key: 'created_by_name', label: t('createdByName') },
        { key: 'created_at', label: t('transactionDate') },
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

    const handleFetchAdjustments = useCallback(async () => {
        setLoading(true);
        try {
            const response = await fetchAdjustments(page, pageSize, searchTerm, filters);

            setAdjustments(response.data);
            setTotalRecords(response.total_count);
        } catch (err) {
            const error = err instanceof Error ? err.message : 'Failed to fetch adjustments';
            toast.error(error);
        } finally {
            setLoading(false);
        }
    }, [page, pageSize, searchTerm, filters]);

    useEffect(() => {
        handleFetchAdjustments();
    }, [handleFetchAdjustments]);

    useEffect(() => {
        setPage(1);
    }, [searchTerm, filters]);

    const onPageChange = (e: PaginatorPageChangeEvent) => {
        setPage(e.page + 1);
        setPageSize(e.rows);
    };

    const renderAdjustmentType = (type: string) => {
        const typeMap: Record<string, { label: string; textColor: string; bgColor: string }> = {
            DEPOSIT: {
                label: wordT('Type.deposit'),
                textColor: 'text-blue-600',
                bgColor: 'bg-blue-600/20',
            },
            WITHDRAWAL: {
                label: wordT('Type.withdrawal'),
                textColor: 'text-green-600',
                bgColor: 'bg-green-600/20',
            },
        };

        const { label, textColor, bgColor } = typeMap[type] || {
            label: type,
            textColor: 'text-gray-600',
            bgColor: 'bg-gray-400/20',
        };

        return (
            <span
                className={`inline-block rounded px-3 py-1.5 text-center text-xs font-medium ${textColor} ${bgColor}`}
            >
                {label}
            </span>
        );
    };

    const renderWalletType = (walletType: string) => {
        const key = walletType.toLowerCase();
        return wordT(`WalletType.${key}`);
    };

    if (loading) {
        return (
            <div className="p-8 text-center">
                <div className="mx-auto size-8 animate-spin rounded-full border-b-2 border-blue-600" />
                <p className="mt-2 text-gray-600">{t('loading')}</p>
            </div>
        );
    }

    if (adjustments?.length === 0) {
        return (
            <div className="p-8 text-center text-gray-500">
                <p>{t('empty')}</p>
            </div>
        );
    }

    return (
        <DataTable
            value={adjustments}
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
                        onPageChange={onPageChange}
                    />
                </div>
            }
        >
            {checkedItems.transaction_id && (
                <Column
                    key="transaction_id"
                    field="transaction_id"
                    header={getColumnLabel('transaction_id')}
                />
            )}
            {checkedItems.username && (
                <Column
                    key="username"
                    field="username"
                    header={getColumnLabel('username')}
                    sortable
                />
            )}
            {checkedItems.type && (
                <Column
                    key="type"
                    field="type"
                    header={getColumnLabel('type')}
                    body={(rowData) => renderAdjustmentType(rowData.type)}
                />
            )}
            {checkedItems.amount && (
                <Column
                    key="amount"
                    header={getColumnLabel('amount')}
                    body={(rowData) => `${rowData.currency} ${formatNumber(rowData.amount, 2, 2)}`}
                />
            )}
            {checkedItems.wallet_type && (
                <Column
                    key="wallet_type"
                    field="wallet_type"
                    header={getColumnLabel('wallet_type')}
                    body={(rowData) => renderWalletType(rowData.wallet_type)}
                />
            )}
            {checkedItems.balance && (
                <Column
                    key="balance"
                    header={getColumnLabel('balance')}
                    body={(rowData) =>
                        `${rowData.currency} ${formatNumber(rowData.balance_before, 2, 2)} / ${rowData.currency} ${formatNumber(rowData.balance_after, 2, 2)}`
                    }
                />
            )}
            {checkedItems.reason && (
                <Column key="reason" field="reason" header={getColumnLabel('reason')} />
            )}
            {checkedItems.reference && (
                <Column key="reference" field="reference" header={getColumnLabel('reference')} />
            )}
            {checkedItems.created_by_name && (
                <Column
                    key="created_by_name"
                    field="created_by_name"
                    header={getColumnLabel('created_by_name')}
                />
            )}
            {checkedItems.created_at && (
                <Column
                    key="created_at"
                    field="created_at"
                    header={getColumnLabel('created_at')}
                    body={(row) => formatDateTime(row.created_at)}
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
                        onToggleDropdown={() => setShowDropdown((prev) => !prev)}
                        onToggleOption={toggleOption}
                        disabledItems={getDisabledItems()}
                    />
                }
            />
        </DataTable>
    );
};

export default WalletAdjustmentTable;
