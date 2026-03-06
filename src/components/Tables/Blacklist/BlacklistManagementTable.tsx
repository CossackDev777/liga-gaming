'use client';

import { memo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Trash2, Edit } from 'lucide-react';
import { Column } from 'primereact/column';
import { Paginator } from 'primereact/paginator';
import { DataTable } from 'primereact/datatable';
import * as Tooltip from '@radix-ui/react-tooltip';

import ComboBox from '@/components/ui/combo-box';
import { Button } from '@/components/ui/button';
import ConfirmDialog from '@/components/Dialog/ConfirmDialog';
import TableEyeOptions from '@/components/Tables/TransactionWallet/TableEyeOptions';
import { formatDateTime } from '@/utils/textFormattingUtil';
import { INITIAL_LIMIT, INITIAL_PAGE, LIMIT_OPTIONS } from '@/utils/constants';
import { TableColumn, useTableColumnVisibility } from '@/lib/useTableColumnVisibility';
import { Blacklist, BlacklistManagementTableProps } from '@/types/blacklistManagementTypes';
import { ACTION_RESTRICTION_LABELS } from '@/utils/constants/blacklist';

const actionRestrictionsRenderer = (row: Blacklist) => {
    return (
        <div className="flex flex-col gap-1">
            {row.actionRestrictions.map((restriction) => (
                <ComboBox
                    key={restriction}
                    type="danger"
                    label={ACTION_RESTRICTION_LABELS[restriction] || `Block ${restriction}`}
                />
            ))}
        </div>
    );
};

const bankInfoRenderer = (row: Blacklist) => {
    if (!row.bankAccountName && !row.bankAccountNumber) {
        return <span className="text-gray-400">N/A</span>;
    }
    return (
        <div className="flex flex-col">
            {row.bankAccountName && <p>{row.bankAccountName}</p>}
            {row.bankAccountNumber && <p>{row.bankAccountNumber}</p>}
        </div>
    );
};

const COLUMNS = [
    {
        label: 'IP Address',
        key: 'ipAddress',
    },
    {
        label: 'Device ID',
        key: 'deviceId',
    },
    {
        label: 'Email Address',
        key: 'emailAddress',
    },
    {
        label: 'Phone Number',
        key: 'phoneNumber',
    },
    {
        label: 'Bank Info',
        key: 'bankInfo',
        body: bankInfoRenderer,
    },
    {
        label: 'Action Restrictions',
        key: 'actionRestrictions',
        body: actionRestrictionsRenderer,
    },
    {
        label: 'Operator',
        key: 'operator',
    },
    {
        label: 'Created Time',
        key: 'createdAt',
        body: (row: Blacklist) => <div>{formatDateTime(row.createdAt)}</div>,
    },
];

const mappedColumns: TableColumn[] = COLUMNS.map(({ key, label }) => ({ label, key }));

const BlacklistManagementTable = ({
    isLoading = false,
    blacklists = [],
    totalCount = 1,
    currentPage = INITIAL_PAGE,
    rowsPerPage = INITIAL_LIMIT,
    onPageChange = () => {},
    onEdit = () => {},
    onDelete = () => {},
}: BlacklistManagementTableProps) => {
    const t = useTranslations('blacklistManagement');
    const {
        checkedItems,
        showDropdown,
        setShowDropdown,
        dropdownRef,
        toggleOption,
        getDisabledItems,
    } = useTableColumnVisibility(mappedColumns);

    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
    const [blacklistToDelete, setBlacklistToDelete] = useState<string | null>(null);

    const handleDelete = (blacklistId: string) => {
        setBlacklistToDelete(blacklistId);
        setConfirmDialogOpen(true);
    };

    const confirmDelete = async () => {
        if (!blacklistToDelete) return;

        setDeletingId(blacklistToDelete);
        setConfirmDialogOpen(false);
        try {
            await onDelete(blacklistToDelete);
        } finally {
            setDeletingId(null);
            setBlacklistToDelete(null);
        }
    };

    const cancelDelete = () => {
        setConfirmDialogOpen(false);
        setBlacklistToDelete(null);
    };

    if (isLoading) {
        return (
            <div className="p-8 text-center">
                <div className="mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
                <p className="mt-2 text-gray-600">Loading blacklist entries...</p>
            </div>
        );
    }

    if (blacklists.length === 0) {
        return (
            <div className="p-8 text-center text-gray-500">
                <p>No blacklist entries found.</p>
            </div>
        );
    }

    const rowClassName = () => {
        return 'h-14 border-b bg-white';
    };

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
            <ConfirmDialog
                open={confirmDialogOpen}
                onConfirm={confirmDelete}
                onCancel={cancelDelete}
                message={t('message.confirmLetter')}
            />
            <Tooltip.Provider delayDuration={200}>
                <div
                    className="rounded-xl bg-white text-center whitespace-nowrap"
                    style={{ overflow: 'visible', position: 'relative' }}
                >
                    <DataTable
                        value={blacklists}
                        dataKey="blacklistId"
                        tableStyle={{ minWidth: '60rem' }}
                        rowClassName={rowClassName}
                        className="custom-td-padding custom-pagination rounded-t-[15px]"
                        style={{ overflow: 'visible' }}
                        first={(currentPage - 1) * rowsPerPage}
                        rows={rowsPerPage}
                        totalRecords={totalCount}
                        footer={
                            <div className="float-right w-[100%] rounded-b-[15px] border border-t-0 border-gray-200">
                                <Paginator
                                    className="float-right mr-3"
                                    first={(currentPage - 1) * rowsPerPage}
                                    rows={rowsPerPage}
                                    totalRecords={totalCount}
                                    rowsPerPageOptions={LIMIT_OPTIONS}
                                    template="PrevPageLink PageLinks NextPageLink RowsPerPageDropdown"
                                    onPageChange={(e) => {
                                        const newPage = Math.floor((e.first ?? 0) / e.rows) + 1;
                                        onPageChange(newPage, e.rows);
                                    }}
                                />
                            </div>
                        }
                    >
                        {COLUMNS.map(
                            ({ label, key, body }) =>
                                checkedItems[key] && (
                                    <Column
                                        key={key}
                                        field={key}
                                        body={body}
                                        header={label}
                                        headerClassName="px-[20px] py-[15px]"
                                        bodyClassName="px-[20px] py-[15px]"
                                    />
                                ),
                        )}

                        <Column
                            header="Actions"
                            body={(rowData: Blacklist) => {
                                const isDeleting = deletingId === rowData.blacklistId;
                                return (
                                    <div className="flex gap-2">
                                        <Button
                                            size="icon"
                                            className="cursor-pointer bg-blue-500 text-white duration-200 hover:bg-blue-500/90"
                                            onClick={() => onEdit(rowData)}
                                        >
                                            <Edit className="h-4 w-4" />
                                        </Button>
                                        <Button
                                            size="icon"
                                            disabled={isDeleting}
                                            className="cursor-pointer bg-red-500 text-white duration-200 hover:bg-red-500/90 disabled:opacity-50"
                                            onClick={() => handleDelete(rowData.blacklistId)}
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                );
                            }}
                            headerClassName="px-[20px] py-[15px]"
                            bodyClassName="px-[20px] py-[15px]"
                        />

                        <Column
                            header={
                                <TableEyeOptions
                                    columns={COLUMNS}
                                    checkedItems={checkedItems}
                                    showDropdown={showDropdown}
                                    dropdownRef={dropdownRef}
                                    onToggleOption={toggleOption}
                                    disabledItems={getDisabledItems()}
                                    onToggleDropdown={() => setShowDropdown((prev) => !prev)}
                                />
                            }
                        />
                    </DataTable>
                </div>
            </Tooltip.Provider>
        </>
    );
};

export default memo(BlacklistManagementTable);
