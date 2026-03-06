'use client';

import { useState } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Paginator } from 'primereact/paginator';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { RootState } from '@/lib/store';
import { useSelector } from 'react-redux';
import ConfirmDeleteDialog from '@/components/Dialog/ConfirmDeleteDialog';
import { useTranslations } from 'next-intl';
import { toast } from 'react-toastify';
import { useDispatch } from 'react-redux';
import { delFixContent } from '@/data/api/AnnouncementCms/Content/contentTableApi';
import { deleteFixContent } from '@/lib/store/slices/tableSlices/AnnouncementCms/cmsManagement/fixContentSlice';

interface ContentRow {
    page: string;
    page_id: string;
    title_eng: string;
    title_th: string;
    updated_at: string;
    updated_by: string;
    eng_status: 'Configured' | 'Not Configured';
    th_status: 'Configured' | 'Not Configured';
}

interface Props {
    loading: boolean;
    currentPage: number;
    totalCount: number;
    rowsPerPage: number;
    onPageChange: (newPage: number, rowsPerPage: number) => void;
    setEditView: () => void;
    setFixContentId: (id: string) => void;
}

export default function FixContentTable({
    currentPage,
    totalCount,
    rowsPerPage,
    onPageChange,
    setEditView,
    setFixContentId,
}: Props) {
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [reason, setReason] = useState('');
    const [deletingFixContent, setDeletingFixContent] = useState<string | null>(null);
    const dispatch = useDispatch();
    const StatusBadge = ({ status }: { status: string }) => (
        <span
            className={
                status === 'Configured'
                    ? 'rounded bg-green-100 px-2 py-1 text-xs text-green-600'
                    : 'rounded bg-yellow-100 px-2 py-1 text-xs text-yellow-600'
            }
        >
            {status}
        </span>
    );
    const T = useTranslations('contentManagement');
    const renderTitle = (row: ContentRow) => (
        <div className="flex flex-col text-xs">
            <span>ENG : {row.title_eng}</span>
            <span>THA : {row.title_th}</span>
        </div>
    );

    const renderLanguageStatus = (row: ContentRow) => (
        <div className="flex flex-col gap-1 text-xs">
            <div className="flex items-center gap-1">
                <span>ENGLISH :</span> <StatusBadge status={row.eng_status} />
            </div>
            <div className="flex items-center gap-1">
                <span>THAILAND :</span> <StatusBadge status={row.th_status} />
            </div>
        </div>
    );

    const renderUpdated = (row: ContentRow) => (
        <div className="flex flex-col text-xs">
            <span>{row.updated_at}</span>
            <span className="text-gray-500">By {row.updated_by}</span>
        </div>
    );
    const tableData = useSelector((state: RootState) => state.fixcontentManagementTable);
    const handleEditClick = (id: string) => {
        setEditView();
        setFixContentId(id);
    };

    const handleRequestDelete = (id: string) => {
        setReason('');
        setConfirmOpen(true);
        setDeletingFixContent(id);
    };
    const handleConfirmDelete = async () => {
        if (!deletingFixContent) return;
        const response = await delFixContent(deletingFixContent, reason);
        setConfirmOpen(false);
        setDeletingFixContent(null);

        if (response) {
            toast.success(T('toast.fixcontentDeleteSuccess'));
            dispatch(deleteFixContent(deletingFixContent));
        } else {
            toast.error(T('toast.fixcontentDeleteError'));
        }
    };
    return (
        <div className="rounded-xl bg-white">
            <DataTable
                value={tableData.contents}
                tableStyle={{ minWidth: '1200px' }}
                rowClassName={() => 'h-14 border-b'}
                className="custom-td-padding custom-pagination overflow-hidden rounded-xl text-left"
                footer={
                    <div className="float-right w-[100%] rounded-b-[15px] border border-t-0 border-gray-200">
                        <Paginator
                            className="float-right mr-3"
                            first={(currentPage - 1) * rowsPerPage}
                            rows={rowsPerPage}
                            totalRecords={totalCount}
                            rowsPerPageOptions={[5, 10, 25]}
                            template="PrevPageLink PageLinks NextPageLink RowsPerPageDropdown"
                            onPageChange={(e) => {
                                const newPage = Math.floor((e.first ?? 0) / e.rows) + 1;
                                onPageChange(newPage, e.rows);
                            }}
                        />
                    </div>
                }
            >
                <Column field="page" header="Page" />
                <Column field="page_id" header="Page ID" />
                <Column header="Title" body={renderTitle} />
                <Column header="Language Status" body={renderLanguageStatus} />
                <Column header="Updated" body={renderUpdated} />
                <Column
                    header="Action"
                    body={(row) => (
                        <div className="flex">
                            <div className="flex gap-2">
                                <Button
                                    className="cursor-pointer"
                                    size="icon"
                                    variant="ghost"
                                    onClick={() => handleEditClick(row.id)}
                                >
                                    <Image
                                        src="/editBtn.png"
                                        alt="edit"
                                        width={36}
                                        height={30}
                                        className="h-[30px] w-9"
                                    />
                                </Button>
                            </div>
                            <div className="flex gap-2 pl-[10px]">
                                <Button
                                    className="cursor-pointer"
                                    size="icon"
                                    variant="ghost"
                                    onClick={() => handleRequestDelete(row.id)}
                                >
                                    <Image
                                        src="/delBtn.png"
                                        alt="delete"
                                        width={36}
                                        height={30}
                                        className="h-[30px] w-9"
                                    />
                                </Button>
                            </div>
                        </div>
                    )}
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
    );
}
