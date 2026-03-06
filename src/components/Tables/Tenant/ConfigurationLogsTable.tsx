'use client';

import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Paginator, PaginatorPageChangeEvent } from 'primereact/paginator';
import { useCallback, useEffect, useState } from 'react';
import { formatDateTime } from '@/utils/textFormattingUtil';
import { fetchConfigurationLogs, ConfigurationLog } from '@/data/api/Tenant/configurationLogsTable';
import { useTableColumnVisibility } from '@/lib/useTableColumnVisibility';
import TableEyeOptions from '../TransactionWallet/TableEyeOptions';
import { toast } from 'react-toastify';
import { useSelector } from 'react-redux';
import { RootState } from '@/lib/store';
import { useTranslations } from 'next-intl';

const ConfigurationLogsTable = () => {
    const t = useTranslations('Settings');
    const tenantId = useSelector((state: RootState) => state.tenantSettings.tenantId);
    const [logs, setLogs] = useState<ConfigurationLog[]>([]);
    const [totalRecords, setTotalRecords] = useState(0);
    const [loading, setLoading] = useState(false);
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    const columns = [
        { key: 'timestamp', label: t('table.datetime') },
        { key: 'action', label: t('table.action') },
        { key: 'admin_user_id', label: t('table.performed_by') },
        { key: 'reason', label: t('table.details') },
        { key: 'ip_address', label: t('table.ip_address') },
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

    const handleFetchLogs = useCallback(async () => {
        setLoading(true);
        try {
            const response = await fetchConfigurationLogs({
                tenantId,
                page,
                pageSize,
            });

            setLogs(response.results);
            setTotalRecords(response.total_count);
        } catch (err) {
            const error = err instanceof Error ? err.message : 'Failed to fetch configuration logs';
            toast.error(error);
        } finally {
            setLoading(false);
        }
    }, [tenantId, page, pageSize]);

    useEffect(() => {
        handleFetchLogs();
    }, [handleFetchLogs]);

    const onPageChange = (e: PaginatorPageChangeEvent) => {
        setPage(e.page + 1);
        setPageSize(e.rows);
    };

    const renderActionBadge = (action: string) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const translatedAction = t(`actions.${action}` as any) || action;

        return (
            <span className="rounded-md bg-blue-100 px-2 py-1 text-xs font-medium text-blue-800">
                {translatedAction}
            </span>
        );
    };

    if (loading) {
        return (
            <div className="p-8 text-center">
                <div className="mx-auto size-8 animate-spin rounded-full border-b-2 border-blue-600" />
                <p className="mt-2 text-gray-600">{t('table.loading')}</p>
            </div>
        );
    }

    if (logs.length === 0) {
        return (
            <div className="p-8 text-center text-gray-500">
                <p>{t('table.no_logs')}</p>
            </div>
        );
    }

    return (
        <DataTable
            value={logs}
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
            {checkedItems.timestamp && (
                <Column
                    key="timestamp"
                    field="timestamp"
                    header={getColumnLabel('timestamp')}
                    body={(row) => formatDateTime(row.timestamp)}
                />
            )}
            {checkedItems.action && (
                <Column
                    key="action"
                    field="action"
                    header={getColumnLabel('action')}
                    body={(rowData) => renderActionBadge(rowData.action)}
                />
            )}
            {checkedItems.admin_user_id && (
                <Column
                    key="admin_user_id"
                    field="admin_user_id"
                    header={getColumnLabel('admin_user_id')}
                />
            )}
            {checkedItems.reason && (
                <Column key="reason" field="reason" header={getColumnLabel('reason')} />
            )}
            {checkedItems.ip_address && (
                <Column key="ip_address" field="ip_address" header={getColumnLabel('ip_address')} />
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

export default ConfigurationLogsTable;
