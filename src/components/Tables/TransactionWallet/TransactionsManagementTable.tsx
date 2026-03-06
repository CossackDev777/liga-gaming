'use client';

import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Paginator, PaginatorPageChangeEvent } from 'primereact/paginator';
import { formatNumber } from '@/utils/textFormattingUtil';
import { GetWalletTransactionsResponse, Transaction } from '@/types/transactionManagementTypes';
import { useTableColumnVisibility } from '@/lib/useTableColumnVisibility';
import { useTranslations } from 'next-intl';
import TableEyeOptions from './TableEyeOptions';
import ComboBox from '@/components/ui/combo-box';

interface TransactionManagementTableProps {
    transactions: Transaction[];
    totalRecords: number;
    loading: boolean;
    page: number;
    pageSize: number;
    summary?: GetWalletTransactionsResponse['summary'] | null;
    onPageChange: (page: number, pageSize: number) => void;
}

const TransactionManagementTable = ({
    transactions,
    totalRecords,
    loading,
    page,
    pageSize,
    onPageChange,
}: TransactionManagementTableProps) => {
    const t = useTranslations('TransactionManagement.Table');
    const wordT = useTranslations('TransactionManagement.SpecialWords');

    const columns = [
        { key: 'transaction_id', label: 'Transaction ID' },
        { key: 'username', label: 'Username' },
        { key: 'contact', label: 'Email & Phone Number' },
        { key: 'type', label: 'Type' },
        { key: 'amount', label: 'Amount Currency' },
        { key: 'balance', label: 'Balance Before / After' },
        { key: 'timestamp', label: 'Timestamp' },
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

    const formatTimestamp = (timestamp: number): string => {
        const date = new Date(timestamp * 1000);
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        const hours = date.getHours();
        const minutes = String(date.getMinutes()).padStart(2, '0');
        const ampm = hours >= 12 ? 'PM' : 'AM';
        const formattedHours = String(hours % 12 || 12).padStart(2, '0');
        return `${day}-${month}-${year} ${formattedHours}:${minutes} ${ampm}`;
    };

    const renderType = (type: string) => {
        const typeMap: Record<
            string,
            {
                comboType: 'hero' | 'confirm' | 'danger' | 'pending' | 'purple' | 'allGames';
                label: string;
            }
        > = {
            DEPOSIT: { comboType: 'hero', label: wordT('Type.deposit') },
            WITHDRAWAL: { comboType: 'confirm', label: wordT('Type.withdrawal') },
            BET: { comboType: 'danger', label: wordT('Type.bet') },
            WIN: { comboType: 'pending', label: wordT('Type.win') },
            ADJUSTMENT: { comboType: 'purple', label: wordT('Type.adjustment') },
            TRANSFER: { comboType: 'allGames', label: wordT('Type.transfer') },
            BONUS: { comboType: 'hero', label: wordT('Type.bonus') },
            REFUND: { comboType: 'pending', label: wordT('Type.refund') },
        };

        const { comboType, label } = typeMap[type] || { comboType: 'hero' as const, label: type };
        return <ComboBox type={comboType} label={label} />;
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
        <>
            <style
                dangerouslySetInnerHTML={{
                    __html: `
          .p-datatable-wrapper,
          .p-datatable-table-container,
          .p-datatable-thead,
          .p-datatable-tbody,
          .p-datatable-thead > tr > th {
            overflow: visible !important;
          }
        `,
                }}
            />
            <div style={{ overflow: 'visible', position: 'relative' }}>
                <DataTable
                    value={transactions}
                    loading={loading}
                    className="custom-pagination custom-td-padding rounded-t-[15px] [&_.p-datatable-table-container]:!overflow-visible [&_.p-datatable-thead]:!overflow-visible [&_.p-datatable-wrapper]:!overflow-visible"
                    style={{ overflow: 'visible' }}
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
                    {checkedItems.contact && (
                        <Column
                            key="contact"
                            field="email"
                            header={getColumnLabel('contact')}
                            body={(rowData) => (
                                <div className="space-y-1 text-nowrap">
                                    {rowData.email && <div>{rowData.email}</div>}
                                    {rowData.phone && <div>{rowData.phone}</div>}
                                </div>
                            )}
                        />
                    )}
                    {checkedItems.type && (
                        <Column
                            key="type"
                            field="type"
                            header={getColumnLabel('type')}
                            body={(rowData) => renderType(rowData.type)}
                        />
                    )}
                    {checkedItems.amount && (
                        <Column
                            key="amount"
                            field="amount"
                            header={getColumnLabel('amount')}
                            body={(rowData) =>
                                `${formatNumber(rowData.amount, 2, 2)} ${rowData.currency}`
                            }
                        />
                    )}
                    {checkedItems.balance && (
                        <Column
                            key="balance"
                            field="balance_before"
                            header={getColumnLabel('balance')}
                            body={(rowData) =>
                                `${formatNumber(rowData.balance_before, 2, 2)} / ${formatNumber(rowData.balance_after, 2, 2)}`
                            }
                        />
                    )}
                    {checkedItems.timestamp && (
                        <Column
                            key="timestamp"
                            field="created_at"
                            header={getColumnLabel('timestamp')}
                            body={(rowData) => formatTimestamp(rowData.created_at)}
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
            </div>
        </>
    );
};

export default TransactionManagementTable;
