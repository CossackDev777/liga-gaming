'use client';

import { memo, useCallback, useState, MouseEvent } from 'react';
import { IoEye } from 'react-icons/io5';
import { Trash2 } from 'lucide-react';
import { Column } from 'primereact/column';
import { Paginator } from 'primereact/paginator';
import { DataTable, DataTableRowClickEvent } from 'primereact/datatable';
import * as Tooltip from '@radix-ui/react-tooltip';
import { useRouter } from '@/i18n/routing';
import ComboBox from '@/components/ui/combo-box';
import TableEyeOptions from '@/components/Tables/TransactionWallet/TableEyeOptions';
import ConfirmDialog from '@/components/Dialog/ConfirmDialog';
import ExpandedDetails from '@/components/Tables/PromotionAndReward/ExpandedDetails';
import { formatDateTime, capitalizeWords } from '@/utils/textFormattingUtil';
import { CATEGORY_TYPES, STATUS_TYPES } from '@/utils/constants/promotion';
import { INITIAL_LIMIT, INITIAL_PAGE, LIMIT_OPTIONS } from '@/utils/constants';
import { TableColumn, useTableColumnVisibility } from '@/lib/useTableColumnVisibility';
import { Promotion, PromotionManagementTableProps } from '@/types/promotionManagementTypes';
import { FaChevronDown } from 'react-icons/fa6';

const datesRenderer = (
    row: Promotion,
    startKey: 'startDate' | 'createdAt',
    endKey: 'endDate' | 'updatedAt',
) => {
    return (
        <div className="flex flex-col">
            <p>{formatDateTime(row[startKey])}</p>
            <p>{formatDateTime(row[endKey])}</p>
        </div>
    );
};

const COLUMNS = [
    {
        label: 'Position',
        key: 'position',
    },
    {
        label: 'Name',
        key: 'name',
        sortable: true,
        body: (row: Promotion) => (
            <div className="flex flex-col gap-1">
                <p className="font-medium">{row.name}</p>
            </div>
        ),
    },
    {
        label: 'Description',
        key: 'description',
    },
    {
        label: 'Category',
        key: 'categories',
        body: (row: Promotion) => (
            <div className="flex flex-col gap-2 px-[13px] py-[5px] text-nowrap">
                {row.categories.map((category, index) => {
                    const categoryKey = category as keyof typeof CATEGORY_TYPES;
                    const type = CATEGORY_TYPES[categoryKey];
                    return <ComboBox key={index} type={type} label={capitalizeWords(category)} />;
                })}
            </div>
        ),
    },
    {
        label: 'Status',
        key: 'status',
        sortable: true,
        body: (row: Promotion) => {
            const statusKey = row.status as keyof typeof STATUS_TYPES;
            const type = STATUS_TYPES[statusKey] || STATUS_TYPES.ACTIVE;
            return <ComboBox type={type} label={capitalizeWords(row.status)} />;
        },
    },
    {
        label: 'Start & End Date',
        key: 'startDate',
        body: (row: Promotion) => datesRenderer(row, 'startDate', 'endDate'),
    },
    {
        label: 'Created & Updated Date',
        key: 'createdAt',
        body: (row: Promotion) => datesRenderer(row, 'createdAt', 'updatedAt'),
    },
    {
        label: 'Actions',
        key: 'action',
    },
];

const mappedColumns: TableColumn[] = COLUMNS.map(({ key, label }) => ({ label, key }));

const PromotionManagementTable = ({
    isLoading = false,
    promotions = [],
    totalCount = 1,
    currentPage = INITIAL_PAGE,
    rowsPerPage = INITIAL_LIMIT,
    onPageChange = () => {},
}: PromotionManagementTableProps) => {
    const router = useRouter();

    const columnsWithActions = COLUMNS.map((col) => {
        if (col.key === 'action') {
            return {
                ...col,
                body: (row: Promotion) => (
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                router.push(
                                    `/promotionreward/promotionManagement/viewPromotion/${row.promotionId}`,
                                );
                            }}
                            className="text-primary flex cursor-pointer items-center justify-center rounded-md border border-black/10 bg-white p-2 duration-200 hover:bg-gray-200"
                        >
                            <IoEye className="size-5" />
                        </button>
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                handleRequestDelete(String(row.promotionId));
                            }}
                            className="flex cursor-pointer items-center justify-center rounded-md bg-red-600 p-2 text-white duration-200 hover:bg-red-700"
                        >
                            <Trash2 className="size-5" />
                        </button>
                    </div>
                ),
            };
        }
        return col;
    });

    const {
        checkedItems,
        showDropdown,
        setShowDropdown,
        dropdownRef,
        toggleOption,
        getDisabledItems,
    } = useTableColumnVisibility(mappedColumns);

    const [expandedRows, setExpandedRows] = useState<Record<string, boolean>>({});
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [deletingPromotionId, setDeletingPromotionId] = useState<string | null>(null);

    const rowExpansionTemplate = (row: Promotion) => <ExpandedDetails row={row} />;

    const handleRequestDelete = (promotionId: string) => {
        setConfirmOpen(true);
        setDeletingPromotionId(promotionId);
    };

    const handleConfirmDelete = async () => {
        if (!deletingPromotionId) return;
        // TODO: Implement delete API call
        setConfirmOpen(false);
        setDeletingPromotionId(null);
    };

    const handleRowClick = useCallback((e: DataTableRowClickEvent) => {
        const rowData = e.data;
        const id = String(rowData.promotionId);

        setExpandedRows((prev) => {
            const next = { ...(prev || {}) };
            if (next[id]) {
                delete next[id];
            } else {
                next[id] = true;
            }

            return next;
        });
    }, []);

    if (isLoading) {
        return (
            <div className="p-8 text-center">
                <div className="mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
                <p className="mt-2 text-gray-600">Loading promotions...</p>
            </div>
        );
    }

    if (promotions.length === 0) {
        return (
            <div className="p-8 text-center text-gray-500">
                <p>No promotions found.</p>
            </div>
        );
    }

    const handleRowToggleClick = (e: MouseEvent<HTMLButtonElement>, id: string) => {
        e.stopPropagation();
        setExpandedRows((prev) => {
            const next = { ...(prev || {}) };
            if (next[id]) delete next[id];
            else next[id] = true;
            return next;
        });
    };

    const rowClassName = (rowData: Promotion) => {
        const id = String(rowData.promotionId);
        const isExpanded = !!expandedRows[id];
        return `h-14 border-b cursor-pointer ${isExpanded ? 'bg-[#61C45414]' : 'bg-white'}`;
    };

    return (
        <Tooltip.Provider delayDuration={200}>
            <div className="rounded-xl bg-white text-center">
                <DataTable
                    value={promotions}
                    dataKey="promotionId"
                    expandedRows={expandedRows}
                    rowExpansionTemplate={rowExpansionTemplate}
                    onRowClick={handleRowClick}
                    rowClassName={rowClassName}
                    className="custom-td-padding custom-pagination overflow-hidden rounded-t-[15px]"
                    first={(currentPage - 1) * rowsPerPage}
                    rows={rowsPerPage}
                    totalRecords={totalCount}
                    footer={
                        <div className="float-right w-full rounded-b-[15px] border border-t-0 border-gray-200">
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
                    {columnsWithActions.map(
                        ({ label, key, sortable, body }) =>
                            checkedItems[key] && (
                                <Column
                                    key={key}
                                    field={key}
                                    body={body}
                                    header={label}
                                    sortable={sortable}
                                    headerClassName="px-[20px] py-[15px]"
                                    bodyClassName="px-[20px] py-[15px]"
                                />
                            ),
                    )}

                    <Column
                        header={
                            <TableEyeOptions
                                columns={columnsWithActions}
                                checkedItems={checkedItems}
                                showDropdown={showDropdown}
                                dropdownRef={dropdownRef}
                                onToggleOption={toggleOption}
                                disabledItems={getDisabledItems()}
                                onToggleDropdown={() => setShowDropdown((prev) => !prev)}
                            />
                        }
                        body={(rowData: Promotion) => {
                            const id = String(rowData.promotionId);
                            const expanded = !!expandedRows[id];

                            return (
                                <button
                                    type="button"
                                    onClick={(e) => handleRowToggleClick(e, id)}
                                    className="bg-primary/10 text-primary flex aspect-[1/1] h-[25px] w-[25px] flex-shrink-0 items-center justify-center rounded-lg"
                                >
                                    <FaChevronDown
                                        className={`transition-transform ${expanded ? 'rotate-0' : 'rotate-180'}`}
                                    />
                                </button>
                            );
                        }}
                        style={{ width: '3rem' }}
                    />
                </DataTable>
            </div>

            <ConfirmDialog
                open={confirmOpen}
                onConfirm={handleConfirmDelete}
                onCancel={() => setConfirmOpen(false)}
                message="Are you sure you want to delete this promotion? This action cannot be undone."
            />
        </Tooltip.Provider>
    );
};

export default memo(PromotionManagementTable);
