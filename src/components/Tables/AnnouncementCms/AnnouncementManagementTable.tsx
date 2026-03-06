'use client';

import { memo, useCallback, useState } from 'react';
import { Edit, Trash2 } from 'lucide-react';
import { Column } from 'primereact/column';
import { Paginator } from 'primereact/paginator';
import { DataTable, DataTableRowClickEvent } from 'primereact/datatable';
import * as Tooltip from '@radix-ui/react-tooltip';
import Image from 'next/image';
import ComboBox from '@/components/ui/combo-box';
import { Button } from '@/components/ui/button';
import TableEyeOptions from '@/components/Tables/TransactionWallet/TableEyeOptions';
import ExpandedDetails from '@/components/Tables/AnnouncementCms/ExpandedDetails';
import { INITIAL_LIMIT, INITIAL_PAGE, LIMIT_OPTIONS } from '@/utils/constants';
import { TableColumn, useTableColumnVisibility } from '@/lib/useTableColumnVisibility';
import {
    AnnouncementManagementTableProps,
    Announcement,
    AnnouncementDetail,
} from '@/types/announcementTypes';
import { useSelector } from 'react-redux';
import { RootState } from '@/lib/store';
import {
    ANNOUNCEMENT_STATUSES,
    ANNOUNCEMENT_TYPES,
    ANNOUNCEMENT_POSITIONS,
} from '@/utils/constants/announcement';
import {
    getAnnouncementById,
    delAnnouncement,
} from '@/data/api/AnnouncementCms/Announcement/announcementTableApi';
import { useDispatch } from 'react-redux';
import { deleteAnnouncement } from '@/lib/store/slices/tableSlices/AnnouncementCms/announcementManagementSlice';
import ConfirmDeleteDialog from '@/components/Dialog/ConfirmDeleteDialog';
import { toast } from 'react-toastify';
import { useTranslations } from 'next-intl';

const formatDate = (timestamp: number | null) => {
    if (!timestamp) return '-';
    return new Date(timestamp * 1000).toLocaleString('en-GB', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
    });
};

export interface ComboBoxProps {
    type: 'confirm' | 'danger' | 'hero' | 'pending' | 'purple' | 'allGames';
    label: string;
}

export const STATUS_TYPE_MAP: Record<keyof typeof ANNOUNCEMENT_STATUSES, ComboBoxProps['type']> = {
    active: 'confirm',
    inactive: 'danger',
    expired: 'pending',
    scheduled: 'hero',
    canceled: 'purple',
};

const AnnouncementManagementTable = ({
    isLoading = false,
    setEditView,
    setEditAnnouncementId,
    totalCount = 1,
    currentPage = INITIAL_PAGE,
    rowsPerPage = INITIAL_LIMIT,
    onPageChange = () => {},
    language = { en: true },
}: AnnouncementManagementTableProps) => {
    const dispatch = useDispatch();
    const T = useTranslations('announcementManagement');
    const COLUMNS = [
        {
            label: 'Type',
            key: 'type',
            sortable: true,
            body: (row: Announcement) => (
                <ComboBox type={row.type} label={ANNOUNCEMENT_TYPES[row.type]} />
            ),
        },
        {
            label: 'Scope',
            key: 'scope',
        },
        {
            label: 'Position',
            key: 'position',
            body: (row: Announcement) => ANNOUNCEMENT_POSITIONS[row.position],
        },
        {
            label: 'Priority',
            key: 'priority',
        },
        {
            label: 'Title',
            key: 'title',
            body: (row: Announcement) => {
                const activeLangs = Object.keys(language).filter((lang) => language[lang]);
                const titles = activeLangs
                    .map((lang) => row.title[lang as keyof typeof row.title])
                    .filter(Boolean);
                return (
                    <div className="flex flex-col gap-1">
                        {titles.map((title, index) => (
                            <div key={activeLangs[index]}>{title}</div>
                        ))}
                    </div>
                );
            },
        },
        {
            label: 'Status',
            key: 'status',
            body: (row: Announcement) => (
                <ComboBox
                    type={STATUS_TYPE_MAP[row.status]}
                    label={ANNOUNCEMENT_STATUSES[row.status]}
                />
            ),
        },
        {
            label: 'Announcement Period',
            key: 'announcementPeriod',
            body: (row: Announcement) => {
                return (
                    <div className="flex justify-center">
                        <div>
                            <div className="flex">
                                <div>Start:</div>
                                <div>{formatDate(row.schedule.start_date)}</div>
                            </div>
                            <div className="flex">
                                <div>End:</div>
                                <div>{formatDate(row.schedule.end_date)}</div>
                            </div>
                        </div>
                    </div>
                );
            },
        },
        {
            label: 'Created By',
            key: 'created_by',
            body: () => <div>John Doe</div>,
        },
        {
            label: 'Created at',
            key: 'created_at',
            body: (row: Announcement) => formatDate(row.created_at),
        },
        {
            label: 'Updated at',
            key: 'updated_at',
            body: (row: Announcement) => formatDate(row.updated_at),
        },
        {
            label: 'Action',
            key: 'action',
            body: (row: Announcement) => (
                <div className="flex gap-2">
                    <Button
                        size="icon"
                        className="cursor-pointer bg-[#2463eb] text-white duration-200 hover:bg-[#2463eb]/90"
                        onClick={() => {
                            setEditView();
                            setEditAnnouncementId(row.announcement_id);
                        }}
                    >
                        <Edit />
                    </Button>
                    <Button
                        size="icon"
                        className="cursor-pointer bg-red-500 text-white duration-200 hover:bg-red-500/90"
                        onClick={() => handleRequestDelete(row.announcement_id)}
                    >
                        <Trash2 />
                    </Button>
                </div>
            ),
        },
    ];

    const mappedColumns: TableColumn[] = COLUMNS.map(({ key, label }) => ({ label, key }));

    const {
        checkedItems,
        showDropdown,
        setShowDropdown,
        dropdownRef,
        toggleOption,
        getDisabledItems,
    } = useTableColumnVisibility(mappedColumns);
    const { announcements } = useSelector((state: RootState) => state.announementManagementTable);

    const [expandedRows, setExpandedRows] = useState<Record<string, boolean>>({});
    const [selectedRow, setSelectedRow] = useState<AnnouncementDetail>({} as AnnouncementDetail);

    const rowExpansionTemplate = () => <ExpandedDetails row={selectedRow} />;

    const handleRowClick = useCallback(async (e: DataTableRowClickEvent) => {
        const rowData = e.data;
        const id = String(rowData.announcement_id);

        try {
            const announcementDetails: AnnouncementDetail = await getAnnouncementById(id);
            setSelectedRow(announcementDetails);
        } catch (e) {
            console.log(e);
        }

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

    const [confirmOpen, setConfirmOpen] = useState(false);
    const [reason, setReason] = useState('');
    const [deletingAnnouncement, setDeletingAnnouncement] = useState<string | null>(null);
    const handleConfirmDelete = async () => {
        if (!deletingAnnouncement) return;
        const response = await delAnnouncement(deletingAnnouncement, reason);
        setConfirmOpen(false);
        setDeletingAnnouncement(null);

        if (response) {
            toast.success(T('toast.announcementDeleteSuccess'));
            dispatch(deleteAnnouncement(deletingAnnouncement));
        } else {
            toast.error(T('toast.announcementDeleteError'));
        }
    };
    if (isLoading) {
        return (
            <div className="p-8 text-center">
                <div className="mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
                <p className="mt-2 text-gray-600">Loading announcements...</p>
            </div>
        );
    }

    if (announcements.length === 0) {
        return (
            <div className="p-8 text-center text-gray-500">
                <p>No announcements found.</p>
            </div>
        );
    }

    const rowClassName = (rowData: Announcement) => {
        const id = String(rowData.announcement_id);
        const isExpanded = !!expandedRows[id];
        return `h-14 border-b cursor-pointer ${isExpanded ? 'bg-[#61C45414]' : 'bg-white'}`;
    };

    const handleRequestDelete = (announcementId: string) => {
        setReason('');
        setConfirmOpen(true);
        setDeletingAnnouncement(announcementId);
    };
    return (
        <Tooltip.Provider delayDuration={200}>
            <div className="rounded-xl bg-white text-center whitespace-nowrap">
                <DataTable
                    value={announcements}
                    dataKey="announcement_id"
                    expandedRows={expandedRows}
                    rowExpansionTemplate={rowExpansionTemplate}
                    tableStyle={{ minWidth: '60rem' }}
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
                    <Column
                        body={(rowData: Announcement) => {
                            const id = String(rowData.announcement_id);
                            const expanded = !!expandedRows[id];
                            return (
                                <button
                                    type="button"
                                    className={`flex items-center justify-center rounded-full border border-gray-400 transition-transform ${expanded ? 'rotate-0' : '-rotate-90'} aspect-[1/1] h-[25px] w-[25px] flex-shrink-0`}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleRowClick({
                                            data: rowData,
                                        } as unknown as DataTableRowClickEvent);
                                    }}
                                >
                                    <Image
                                        src="/expandBtn.svg"
                                        alt="Expand"
                                        width={25}
                                        height={25}
                                    />
                                </button>
                            );
                        }}
                        style={{ width: '3rem' }}
                    />
                </DataTable>
                <ConfirmDeleteDialog
                    open={confirmOpen}
                    onConfirm={handleConfirmDelete}
                    onCancel={() => setConfirmOpen(false)}
                    message={T('message.confirmLetter')}
                    reason={reason}
                    setReason={setReason}
                />
            </div>
        </Tooltip.Provider>
    );
};

export default memo(AnnouncementManagementTable);
