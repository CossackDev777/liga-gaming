'use client';

import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Paginator, PaginatorPageChangeEvent } from 'primereact/paginator';
import { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { capitalizeFirst, formatDateTime, formatNumber } from '@/utils/textFormattingUtil';
import { fetchCurrencies } from '@/data/api/TransactionWallet/currenciesManagement';
import { Currency } from '@/types/currenciesTypes';
import { Button } from '../../ui/button';
import { Edit } from 'lucide-react';
import { openModal } from '@/lib/store/slices/modalSlices/TransactionWallet/currenciesManagementSlice';
import { RootState } from '@/lib/store';
import { toast } from 'react-toastify';
import { useTableColumnVisibility } from '@/lib/useTableColumnVisibility';
import { CurrenciesManagementFilterState } from '@/components/Sheet/currenciesManagement/currenciesManagementFilterPanel';
import TableEyeOptions from './TableEyeOptions';
import { useTranslations } from 'next-intl';

const CurrenciesTable = ({
    searchTerm,
    filters,
}: {
    searchTerm: string;
    filters: CurrenciesManagementFilterState;
}) => {
    const t = useTranslations('CurrenciesManagement.Table');
    const wordT = useTranslations('CurrenciesManagement.SpecialWords');

    const [currencies, setCurrencies] = useState<Currency[]>([]);
    const [totalRecords, setTotalRecords] = useState(0);
    const [loading, setLoading] = useState(false);
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    const columns = [
        { key: 'currency_code', label: t('currency') },
        { key: 'currency_name', label: t('currencyName') },
        { key: 'symbol', label: t('symbol') },
        { key: 'network', label: t('network') },
        { key: 'decimal_places', label: t('decimalPlaces') },
        { key: 'exchange_rate', label: t('exchangeRate') },
        { key: 'updated_at', label: t('lastUpdateTime') },
        { key: 'total_volume_24h', label: t('volume') },
        { key: 'transaction_count_24h', label: t('count') },
        { key: 'status', label: t('status') },
        { key: 'actions', label: t('actions') },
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

    const dispatch = useDispatch();
    const lastStatusUpdate = useSelector(
        (state: RootState) => state.currenciesManagementModal.lastStatusUpdate,
    );
    const lastCurrencyDataUpdate = useSelector(
        (state: RootState) => state.currenciesManagementModal.lastCurrencyDataUpdate,
    );

    const handleFetchCurrencies = useCallback(async () => {
        setLoading(true);
        try {
            const response = await fetchCurrencies(page, pageSize, searchTerm, filters);

            setCurrencies(response.data);
            setTotalRecords(response.total_count);
        } catch (err) {
            const error = err instanceof Error ? err.message : 'Failed to fetch currencies';
            toast.error(error);
        } finally {
            setLoading(false);
        }
    }, [page, pageSize, searchTerm, filters]);

    const handleEditCurrency = (currency: Currency) => {
        dispatch(openModal({ mode: 'edit', currency }));
    };

    useEffect(() => {
        handleFetchCurrencies();
    }, [handleFetchCurrencies]);

    useEffect(() => {
        setPage(1);
    }, [searchTerm, filters]);

    useEffect(() => {
        if (lastStatusUpdate) {
            setCurrencies((prev) =>
                prev.map((c) =>
                    c.currency_code === lastStatusUpdate.currency_code
                        ? { ...c, status: lastStatusUpdate.status }
                        : c,
                ),
            );
        }
    }, [lastStatusUpdate]);

    useEffect(() => {
        if (lastCurrencyDataUpdate) {
            setCurrencies((prev) =>
                prev.map((c) =>
                    c.currency_code === lastCurrencyDataUpdate.currency_code
                        ? {
                              ...c,
                              currency_name: lastCurrencyDataUpdate.currency_name,
                              symbol: lastCurrencyDataUpdate.symbol,
                              decimal_places: lastCurrencyDataUpdate.decimal_places,
                          }
                        : c,
                ),
            );
        }
    }, [lastCurrencyDataUpdate]);

    const onPageChange = (e: PaginatorPageChangeEvent) => {
        setPage(e.page + 1);
        setPageSize(e.rows);
    };

    const renderStatus = (status: string) => {
        const map: Record<string, { label: string; color: string; bg: string }> = {
            ACTIVE: {
                label: wordT('Status.active'),
                color: 'text-green-600',
                bg: 'bg-green-600/20',
            },
            INACTIVE: {
                label: wordT('Status.inactive'),
                color: 'text-red-600',
                bg: 'bg-red-600/20',
            },
        };
        const { label, color, bg } = map[status] || {
            label: status,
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

    if (currencies?.length === 0) {
        return (
            <div className="p-8 text-center text-gray-500">
                <p>{t('empty')}</p>
            </div>
        );
    }

    return (
        <DataTable
            value={currencies}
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
            {checkedItems.currency_code && (
                <Column
                    key="currency_code"
                    field="currency_code"
                    header={getColumnLabel('currency_code')}
                    body={(rowData: Currency) => (
                        <span className="bg-primary inline-block rounded px-3 py-1 text-xs text-white">
                            {rowData.currency_code}
                        </span>
                    )}
                />
            )}
            {checkedItems.currency_name && (
                <Column
                    key="currency_name"
                    field="currency_name"
                    sortable
                    header={getColumnLabel('currency_name')}
                />
            )}
            {checkedItems.symbol && (
                <Column key="symbol" field="symbol" header={getColumnLabel('symbol')} />
            )}
            {checkedItems.network && (
                <Column
                    key="network"
                    field="network"
                    header={getColumnLabel('network')}
                    body={(rowData: Currency) =>
                        rowData.network ? capitalizeFirst(rowData.network) : wordT('notApplicable')
                    }
                />
            )}
            {checkedItems.decimal_places && (
                <Column
                    key="decimal_places"
                    field="decimal_places"
                    header={getColumnLabel('decimal_places')}
                />
            )}
            {checkedItems.exchange_rate && (
                <Column
                    key="exchange_rate"
                    field="exchange_rate"
                    header={getColumnLabel('exchange_rate')}
                    body={(rowData: Currency) => formatNumber(rowData.exchange_rate ?? null, 4, 2)}
                />
            )}
            {checkedItems.updated_at && (
                <Column
                    key="updated_at"
                    field="updated_at"
                    header={getColumnLabel('updated_at')}
                    body={(rowData: Currency) => formatDateTime(rowData.created_at)}
                />
            )}
            {checkedItems.total_volume_24h && (
                <Column
                    key="total_volume_24h"
                    field="statistics.total_volume_24h"
                    header={getColumnLabel('total_volume_24h')}
                    body={(rowData: Currency) =>
                        formatNumber(rowData.statistics?.total_volume_24h ?? null, 2, 2)
                    }
                />
            )}
            {checkedItems.transaction_count_24h && (
                <Column
                    key="transaction_count_24h"
                    field="statistics.transaction_count_24h"
                    header={getColumnLabel('transaction_count_24h')}
                    body={(rowData: Currency) =>
                        formatNumber(rowData.statistics?.transaction_count_24h ?? null, 0, 0)
                    }
                />
            )}
            {checkedItems.status && (
                <Column
                    key="status"
                    field="status"
                    header={getColumnLabel('status')}
                    body={(rowData: Currency) => renderStatus(rowData.status)}
                />
            )}
            {checkedItems.actions && (
                <Column
                    field="actions"
                    header={getColumnLabel('actions')}
                    body={(rowData: Currency) => (
                        <Button
                            size="icon"
                            className="bg-primary hover:bg-primary/90 cursor-pointer text-white duration-200"
                            onClick={() => handleEditCurrency(rowData)}
                        >
                            <Edit />
                        </Button>
                    )}
                />
            )}
            <Column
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

export default CurrenciesTable;
