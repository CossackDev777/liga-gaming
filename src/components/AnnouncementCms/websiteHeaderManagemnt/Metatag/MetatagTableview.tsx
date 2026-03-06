'use client';

import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '@/lib/store';
import { memo, useCallback, useState, useEffect, useMemo } from 'react';
import { Edit, Trash2 } from 'lucide-react';
import { Column } from 'primereact/column';
import { Paginator } from 'primereact/paginator';
import { DataTable } from 'primereact/datatable';
import * as Tooltip from '@radix-ui/react-tooltip';
import { Button } from '@/components/ui/button';
import { INITIAL_LIMIT, INITIAL_PAGE, LIMIT_OPTIONS } from '@/utils/constants';
import { TableColumn, useTableColumnVisibility } from '@/lib/useTableColumnVisibility';
import { toast } from 'react-toastify';
import { openModal } from '@/lib/store/slices/modalSlices/AnnouncementCms/metaTagModalSlice';
import {
    getMetatagTableData,
    deleteMetatagConfiguration,
} from '@/services/headerTagServices/metaTagService';
import { MetatagRow } from '@/types/metaTagType';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from '@/components/ui/dialog';
import { AlertTriangle } from 'lucide-react';

interface MetaContentTableViewProps {
    isLoading?: boolean;
    currentPage?: number;
    rowsPerPage?: number;
    onPageChange?: (page: number, rows: number) => void;
}

const MetaContentTableView = ({
    isLoading: externalLoading = false,
    currentPage = INITIAL_PAGE,
    rowsPerPage = INITIAL_LIMIT,
    onPageChange = () => {},
}: MetaContentTableViewProps) => {
    const dispatch = useDispatch();
    const refreshTrigger = useSelector((state: RootState) => state.metaTagModal.refreshTrigger);

    const [data, setData] = useState<MetatagRow[]>([]);
    const [totalCount, setTotalCount] = useState(0);
    const [isFetching, setIsFetching] = useState(false);

    const [confirmOpen, setConfirmOpen] = useState(false);
    const [deletingId, setDeletingId] = useState<string | null>(null);

    const fetchData = useCallback(async () => {
        setIsFetching(true);
        try {
            const response = await getMetatagTableData({ page: currentPage, limit: rowsPerPage });
            setData(response.list);
            setTotalCount(response.total_counts);
        } catch (e) {
            console.error('Failed to fetch meta tags:', e);
            toast.error('Failed to load meta content data.');
            setData([]);
            setTotalCount(0);
        } finally {
            setIsFetching(false);
        }
    }, [currentPage, rowsPerPage]);

    useEffect(() => {
        fetchData();
    }, [fetchData, refreshTrigger]);

    const handleEdit = useCallback(
        (item: MetatagRow) => {
            dispatch(
                openModal({
                    mode: 'edit',
                    metaTagId: item.meta_tag_id,
                    metaTagData: { name: item.name, content: item.content },
                }),
            );
        },
        [dispatch],
    );

    const handleRequestDelete = useCallback((id: string) => {
        setDeletingId(id);
        setConfirmOpen(true);
    }, []);

    const handleConfirmDelete = useCallback(async () => {
        if (!deletingId) return;
        try {
            await deleteMetatagConfiguration(deletingId);
            toast.success('Meta tag deleted successfully!');
            setConfirmOpen(false);
            setDeletingId(null);
            fetchData();
        } catch (err) {
            console.error('Failed to delete meta tag:', err);
            toast.error(err instanceof Error ? err.message : 'Failed to delete meta tag.');
        }
    }, [deletingId, fetchData]);

    const COLUMNS = useMemo(
        () => [
            { label: 'Name', key: 'name' },
            { label: 'Content', key: 'content' },
            {
                label: 'Actions',
                key: 'actions',
                body: (row: MetatagRow) => (
                    <div className="flex gap-2">
                        <Button
                            size="icon"
                            className="bg-blue-600 text-white hover:bg-blue-700"
                            onClick={() => handleEdit(row)}
                        >
                            <Edit size={16} />
                        </Button>
                        <Button
                            size="icon"
                            className="bg-red-500 text-white hover:bg-red-600"
                            onClick={() => handleRequestDelete(row.meta_tag_id)}
                        >
                            <Trash2 size={16} />
                        </Button>
                    </div>
                ),
            },
        ],
        [handleEdit, handleRequestDelete],
    );

    const mappedColumns: TableColumn[] = useMemo(
        () => COLUMNS.map(({ key, label }) => ({ key, label })),
        [COLUMNS],
    );
    const { checkedItems } = useTableColumnVisibility(mappedColumns);

    const isLoading = externalLoading || isFetching;

    if (isLoading)
        return (
            <div className="p-8 text-center">
                <div className="mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
                <p className="mt-2 text-gray-600">Loading content...</p>
            </div>
        );

    if (!data || data.length === 0)
        return (
            <div className="p-8 text-center text-gray-500">
                <p>No meta content found.</p>
            </div>
        );

    return (
        <Tooltip.Provider delayDuration={200}>
            <div className="rounded-xl bg-white text-center whitespace-nowrap">
                <DataTable
                    value={data}
                    dataKey="meta_tag_id"
                    tableStyle={{ minWidth: '60rem' }}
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
                        ({ key, label, body }) =>
                            checkedItems[key] && (
                                <Column
                                    key={key}
                                    field={key}
                                    body={body}
                                    header={label}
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
                                    Are you sure you want to delete this meta tag?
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
                                    className="w-full rounded-lg bg-red-500 px-5 py-2 text-white hover:bg-red-600"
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

export default memo(MetaContentTableView);
