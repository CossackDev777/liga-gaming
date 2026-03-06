'use client';

import { useSelector } from 'react-redux';
import { RootState } from '@/lib/store';
import { memo, useCallback, useState, useEffect } from 'react';
import { Edit, Trash2, AlertTriangle } from 'lucide-react';
import { Column } from 'primereact/column';
import { Paginator } from 'primereact/paginator';
import { DataTable } from 'primereact/datatable';
import * as Tooltip from '@radix-ui/react-tooltip';
import { Button } from '@/components/ui/button';
import { INITIAL_LIMIT, INITIAL_PAGE, LIMIT_OPTIONS } from '@/utils/constants';
import { TableColumn, useTableColumnVisibility } from '@/lib/useTableColumnVisibility';
import { toast } from 'react-toastify';
import { useDispatch } from 'react-redux';
import { openModal as openLinkTagModal } from '@/lib/store/slices/modalSlices/AnnouncementCms/linkTagModalSlice';
import {
    deleteLinkTagConfiguration,
    getLinkTagTableData,
} from '@/services/headerTagServices/linktagService';
import { LinkTagRow } from '@/types/linktagTypes';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from '@/components/ui/dialog';

interface LinkTagTableViewProps {
    isLoading?: boolean;
    totalCount?: number;
    currentPage?: number;
    rowsPerPage?: number;
    onPageChange?: (page: number, rows: number) => void;
}

const LinkTagTableView = ({
    isLoading: externalLoading = false,
    currentPage = INITIAL_PAGE,
    rowsPerPage = INITIAL_LIMIT,
    onPageChange = () => {},
}: LinkTagTableViewProps) => {
    const dispatch = useDispatch();
    const refreshTrigger = useSelector((state: RootState) => state.linkTagModal.refreshTrigger);

    const [data, setData] = useState<LinkTagRow[]>([]);
    const [fetchedTotalCount, setFetchedTotalCount] = useState(0);
    const [isFetching, setIsFetching] = useState(false);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [deletingId, setDeletingId] = useState<string | null>(null);

    const fetchData = useCallback(async () => {
        setIsFetching(true);
        try {
            const response = await getLinkTagTableData({
                page: currentPage,
                limit: rowsPerPage,
            });

            setData(response.list);
            setFetchedTotalCount(response.total_count);
        } catch (e) {
            console.error('Error fetching link tag data:', e);
            toast.error('Failed to load link tag data.');
            setData([]);
            setFetchedTotalCount(0);
        } finally {
            setIsFetching(false);
        }
    }, [currentPage, rowsPerPage]);

    useEffect(() => {
        fetchData();
    }, [fetchData, refreshTrigger]);

    const handleEdit = useCallback(
        (item: LinkTagRow) => {
            dispatch(
                openLinkTagModal({
                    mode: 'edit',
                    linkTagId: item.linkTagId,
                    linkTagData: {
                        rel: item.rel,
                        type: item.type,
                        href: item.href,
                    },
                }),
            );
        },
        [dispatch],
    );

    const handleRequestDelete = useCallback((id: string) => {
        setConfirmOpen(true);
        setDeletingId(id);
    }, []);

    const handleConfirmDelete = useCallback(async () => {
        if (!deletingId) return;

        try {
            await deleteLinkTagConfiguration(deletingId);
            toast.success('Link tag deleted successfully!');

            setConfirmOpen(false);
            setDeletingId(null);

            fetchData();
        } catch (error) {
            console.error('Failed to delete link tag:', error);
            toast.error(error instanceof Error ? error.message : 'Failed to delete link tag.');
        }
    }, [deletingId, fetchData]);

    const COLUMNS = [
        {
            label: 'Rel',
            key: 'rel',
        },
        {
            label: 'Type',
            key: 'type',
        },
        {
            label: 'Href',
            key: 'href',
            sortable: false,
        },
        {
            label: 'Actions',
            key: 'actions',
            sortable: false,
            body: (row: LinkTagRow) => (
                <div className="flex gap-2">
                    <Button
                        size="icon"
                        className="cursor-pointer bg-[#2463eb] text-white duration-200 hover:bg-[#2463eb]/90"
                        onClick={() => handleEdit(row)}
                    >
                        <Edit size={16} />
                    </Button>

                    <Button
                        size="icon"
                        className="cursor-pointer bg-red-500 text-white duration-200 hover:bg-red-500/90"
                        onClick={() => handleRequestDelete(row.linkTagId)}
                    >
                        <Trash2 size={16} />
                    </Button>
                </div>
            ),
        },
    ];

    const mappedColumns: TableColumn[] = COLUMNS.map(({ key, label }) => ({ label, key }));
    const { checkedItems } = useTableColumnVisibility(mappedColumns);

    const isLoading = externalLoading || isFetching;

    if (isLoading) {
        return (
            <div className="p-8 text-center">
                <div className="mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
                <p className="mt-2 text-gray-600">Loading content...</p>
            </div>
        );
    }

    if (!data || data.length === 0) {
        return (
            <div className="p-8 text-center text-gray-500">
                <p>No link content found.</p>
            </div>
        );
    }

    return (
        <Tooltip.Provider delayDuration={200}>
            <div className="rounded-xl bg-white text-center whitespace-nowrap">
                <DataTable
                    value={data}
                    dataKey="linkTagId"
                    tableStyle={{ minWidth: '60rem' }}
                    className="custom-td-padding custom-pagination overflow-hidden rounded-t-[15px]"
                    first={(currentPage - 1) * rowsPerPage}
                    rows={rowsPerPage}
                    totalRecords={fetchedTotalCount}
                    footer={
                        <div className="float-right w-[100%] rounded-b-[15px] border border-t-0 border-gray-200">
                            <Paginator
                                className="float-right mr-3"
                                first={(currentPage - 1) * rowsPerPage}
                                rows={rowsPerPage}
                                totalRecords={fetchedTotalCount}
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
                    {COLUMNS.filter(({ key }) => checkedItems[key]).map(
                        ({ label, key, sortable, body }) => (
                            <Column
                                key={key}
                                field={key}
                                body={body}
                                header={label}
                                sortable={sortable}
                                headerClassName="px-[20px] py-[15px] text-left"
                                bodyClassName="px-[20px] py-[15px] text-left"
                            />
                        ),
                    )}
                </DataTable>

                {confirmOpen && (
                    <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
                        <DialogContent className="rounded-lg p-6 sm:max-w-[340px]">
                            <DialogHeader className="text-center">
                                <AlertTriangle className="mx-auto h-12 w-12 text-orange-500" />
                                <DialogTitle className="mt-4 text-center text-lg font-bold text-gray-900">
                                    Are you sure you want to delete this link tag?
                                </DialogTitle>
                                <p className="mt-2 text-center text-lg text-gray-600">
                                    This action cannot be undone.
                                </p>
                            </DialogHeader>

                            <DialogFooter className="mt-6 flex justify-end gap-3">
                                <Button
                                    variant="outline"
                                    onClick={() => setConfirmOpen(false)}
                                    className="w-full rounded-lg border-none bg-gray-300 px-5 py-2 text-gray-500 hover:bg-gray-300"
                                >
                                    Discard
                                </Button>
                                <Button
                                    className="w-full rounded-lg bg-red-500 px-5 py-2 text-white hover:bg-red-500"
                                    onClick={handleConfirmDelete}
                                >
                                    Delete
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                )}
            </div>
        </Tooltip.Provider>
    );
};

export default memo(LinkTagTableView);
