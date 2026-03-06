'use client';

import { memo, useState, useCallback, MouseEvent } from 'react';
import { Column } from 'primereact/column';
import { Paginator } from 'primereact/paginator';
import { DataTable, DataTableRowClickEvent } from 'primereact/datatable';
import { FaChevronDown } from 'react-icons/fa6';

import ComboBox from '@/components/ui/combo-box';
import { Button } from '@/components/ui/button';
import TableEyeOptions from '@/components/Tables/TransactionWallet/TableEyeOptions';
import { formatDateTime } from '@/utils/textFormattingUtil';
import { INITIAL_LIMIT, INITIAL_PAGE, LIMIT_OPTIONS } from '@/utils/constants';
import { TableColumn, useTableColumnVisibility } from '@/lib/useTableColumnVisibility';
import {
    KycManagement,
    KycManagementTableProps,
    KycApplicationStatus,
} from '@/types/kycManagementTypes';

const statusRenderer = (row: KycManagement) => {
    const statusTypeMap: Record<KycApplicationStatus, 'pending' | 'hero' | 'confirm' | 'danger'> = {
        [KycApplicationStatus.PENDING]: 'pending',
        [KycApplicationStatus.IN_REVIEW]: 'hero',
        [KycApplicationStatus.APPROVED]: 'confirm',
        [KycApplicationStatus.REJECTED]: 'danger',
    };

    const statusLabelMap: Record<KycApplicationStatus, string> = {
        [KycApplicationStatus.PENDING]: 'Pending',
        [KycApplicationStatus.IN_REVIEW]: 'In Review',
        [KycApplicationStatus.APPROVED]: 'Approved',
        [KycApplicationStatus.REJECTED]: 'Rejected',
    };

    return <ComboBox type={statusTypeMap[row.status]} label={statusLabelMap[row.status]} />;
};

const currencyRenderer = (row: KycManagement) => {
    if (!row.currency) {
        return <span className="text-gray-400">N/A</span>;
    }

    const currencyTypeMap: Record<string, 'hero' | 'confirm' | 'purple' | 'allGames'> = {
        USD: 'confirm',
        EUR: 'hero',
        GBP: 'purple',
        JPY: 'allGames',
        AUD: 'confirm',
        CAD: 'hero',
    };

    return <ComboBox type={currencyTypeMap[row.currency] || 'hero'} label={row.currency} />;
};

const requestedByRenderer = (row: KycManagement) => {
    if (!row.requested) {
        return <span className="text-gray-400">N/A</span>;
    }
    return (
        <div className="flex flex-col">
            <p className="font-medium">{row.requested.user_name}</p>
            <p className="text-xs text-gray-500">{row.requested.type}</p>
        </div>
    );
};

const tagsRenderer = (row: KycManagement) => {
    if (!row.tags || row.tags.length === 0) {
        return <span className="text-gray-400">N/A</span>;
    }
    return (
        <div className="flex flex-wrap gap-1">
            {row.tags.map((tag, index) => (
                <ComboBox key={index} type="hero" label={tag} />
            ))}
        </div>
    );
};

const lastAccessUrlRenderer = (row: KycManagement) => {
    if (!row.lastAccessUrl) {
        return <span className="text-gray-400">N/A</span>;
    }
    return (
        <a
            href={row.lastAccessUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-500 hover:underline"
        >
            View URL
        </a>
    );
};

const COLUMNS = [
    {
        label: 'Username',
        key: 'userName',
    },
    {
        label: 'Requested By',
        key: 'requested',
        body: requestedByRenderer,
    },
    {
        label: 'Tags',
        key: 'tags',
        body: tagsRenderer,
    },
    {
        label: 'Currency',
        key: 'currency',
        body: currencyRenderer,
    },
    {
        label: 'Requested Time',
        key: 'createdAt',
        body: (row: KycManagement) => (
            <div>{row.requested ? formatDateTime(row.requested.time) : 'N/A'}</div>
        ),
    },
    {
        label: 'Status',
        key: 'status',
        body: statusRenderer,
    },
    {
        label: 'Last Access URL',
        key: 'lastAccessUrl',
        body: lastAccessUrlRenderer,
    },
    {
        label: 'Remarks',
        key: 'remarks',
    },
];

const mappedColumns: TableColumn[] = COLUMNS.map(({ key, label }) => ({ label, key }));

const KYCManagementTable = ({
    isLoading = false,
    kycApplications = [],
    totalCount = 1,
    currentPage = INITIAL_PAGE,
    rowsPerPage = INITIAL_LIMIT,
    onPageChange = () => {},
    onRemark = () => {},
    onSendRequest = async () => {},
    onApprove = async () => {},
    onReject = async () => {},
}: KycManagementTableProps) => {
    const {
        checkedItems,
        showDropdown,
        setShowDropdown,
        dropdownRef,
        toggleOption,
        getDisabledItems,
    } = useTableColumnVisibility(mappedColumns);

    const [expandedRows, setExpandedRows] = useState<Record<string, boolean>>({});
    const [actingId, setActingId] = useState<string | null>(null);

    const handleAction = async (actionFn: (id: string) => Promise<void>, id: string) => {
        setActingId(id);
        try {
            await actionFn(id);
        } finally {
            setActingId(null);
        }
    };

    const rowExpansionTemplate = (row: KycManagement) => {
        const isActing = actingId === row.kycApplicationId;
        const isPending = row.status === KycApplicationStatus.PENDING;
        const isInReview = row.status === KycApplicationStatus.IN_REVIEW;
        const canApproveOrReject = isPending || isInReview;

        return (
            <div className="flex justify-end gap-3 bg-[#F5F8FA] px-5 py-4">
                <Button
                    className="h-auto cursor-pointer bg-blue-600 px-4 py-2 text-white duration-200 hover:bg-blue-600/90"
                    onClick={() => onRemark(row)}
                    disabled={isActing}
                >
                    Remark
                </Button>

                {isPending && (
                    <Button
                        className="h-auto cursor-pointer border-1 border-blue-600 bg-white px-4 py-2 text-blue-600 duration-200 hover:bg-blue-50"
                        onClick={() =>
                            handleAction((id) => onSendRequest(id), row.kycApplicationId)
                        }
                        disabled={isActing}
                    >
                        Send Request
                    </Button>
                )}

                {canApproveOrReject && (
                    <>
                        <Button
                            className="h-auto cursor-pointer bg-green-500 px-4 py-2 text-white duration-200 hover:bg-green-500/90"
                            onClick={() =>
                                handleAction((id) => onApprove(id), row.kycApplicationId)
                            }
                            disabled={isActing}
                        >
                            Approve
                        </Button>

                        <Button
                            className="h-auto cursor-pointer bg-red-500 px-4 py-2 text-white duration-200 hover:bg-red-500/90"
                            onClick={() => handleAction((id) => onReject(id), row.kycApplicationId)}
                            disabled={isActing}
                        >
                            Reject
                        </Button>
                    </>
                )}
            </div>
        );
    };

    const handleRowClick = useCallback((e: DataTableRowClickEvent) => {
        const rowData = e.data;
        const id = String(rowData.kycApplicationId);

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

    const handleRowToggleClick = (e: MouseEvent<HTMLButtonElement>, id: string) => {
        e.stopPropagation();
        setExpandedRows((prev) => {
            const next = { ...(prev || {}) };
            if (next[id]) delete next[id];
            else next[id] = true;
            return next;
        });
    };

    if (isLoading) {
        return (
            <div className="p-8 text-center">
                <div className="mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
                <p className="mt-2 text-gray-600">Loading KYC applications...</p>
            </div>
        );
    }

    if (kycApplications.length === 0) {
        return (
            <div className="p-8 text-center text-gray-500">
                <p>No KYC applications found.</p>
            </div>
        );
    }

    const rowClassName = (rowData: KycManagement) => {
        const id = String(rowData.kycApplicationId);
        const isExpanded = expandedRows[id];
        return `h-14 border-b cursor-pointer ${isExpanded ? 'bg-[#61C45414]' : 'bg-white'}`;
    };

    return (
        <div className="rounded-xl bg-white text-center">
            <DataTable
                value={kycApplications}
                dataKey="kycApplicationId"
                expandedRows={expandedRows}
                rowExpansionTemplate={rowExpansionTemplate}
                onRowClick={handleRowClick}
                rowClassName={rowClassName}
                className="custom-td-padding custom-pagination overflow-hidden rounded-t-[15px]"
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
                    body={(rowData: KycManagement) => {
                        const id = String(rowData.kycApplicationId);
                        const expanded = expandedRows[id];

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
    );
};

export default memo(KYCManagementTable);
