'use client';

import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '@/lib/store';
import { memo, useCallback, useState, useEffect, useMemo } from 'react';
import { Edit } from 'lucide-react';
import { Column } from 'primereact/column';
import { Paginator } from 'primereact/paginator';
import { DataTable } from 'primereact/datatable';
import * as Tooltip from '@radix-ui/react-tooltip';
import { Button } from '@/components/ui/button';
import { INITIAL_LIMIT, INITIAL_PAGE, LIMIT_OPTIONS } from '@/utils/constants';
import { TableColumn, useTableColumnVisibility } from '@/lib/useTableColumnVisibility';
import { toast } from 'react-toastify';
import { openModal } from '@/lib/store/slices/modalSlices/AnnouncementCms/customScriptModalSlice';
import { getCustomScriptTableData } from '@/services/headerTagServices/customScriptService';
import { CustomScriptData, CustomScriptRow } from '@/types/customScriptTypes';
import { getTenantId } from '@/utils/authStorage';

interface CustomScriptTableViewProps {
    isLoading?: boolean;
    currentPage?: number;
    rowsPerPage?: number;
    onPageChange?: (page: number, rows: number) => void;
}

const CustomScriptTableView = ({
    isLoading: externalLoading = false,
    currentPage = INITIAL_PAGE,
    rowsPerPage = INITIAL_LIMIT,
    onPageChange = () => {},
}: CustomScriptTableViewProps) => {
    const dispatch = useDispatch();
    const refreshTrigger = useSelector(
        (state: RootState) => state.customScriptModal.refreshTrigger,
    );
    const tenantId = getTenantId() || '';

    const [data, setData] = useState<CustomScriptRow[]>([]);
    const [totalCount, setTotalCount] = useState(0);
    const [isFetching, setIsFetching] = useState(false);

    const fetchData = useCallback(async () => {
        setIsFetching(true);
        try {
            const res = await getCustomScriptTableData({
                tenantId: tenantId,
                page: currentPage,
                limit: rowsPerPage,
            });
            setData(res.list);
            setTotalCount(res.total_counts);
        } catch (e) {
            console.error('Failed to fetch custom scripts:', e);
            toast.error('Failed to load custom script data.');
            setData([]);
            setTotalCount(0);
        } finally {
            setIsFetching(false);
        }
    }, [currentPage, rowsPerPage, tenantId]);

    useEffect(() => {
        fetchData();
    }, [fetchData, refreshTrigger]);

    const handleEdit = useCallback(
        (item: CustomScriptData) => {
            dispatch(
                openModal({
                    customScriptId: item.customScriptId,
                    customScriptData: {
                        domainName: item.domainName,
                        gARoot: item.gARoot,
                        gATenant: item.gATenant,
                        fbPixelRoot: item.fbPixelRoot,
                        fbPixelTenant: item.fbPixelTenant,
                        tiktokPixelRoot: item.tiktokPixelRoot,
                        tiktokPixelTenant: item.tiktokPixelTenant,
                        seoClarityRoot: item.seoClarityRoot,
                        seoClarityTenant: item.seoClarityTenant,
                    },
                }),
            );
        },
        [dispatch],
    );

    const COLUMNS = useMemo(
        () => [
            { label: 'Domain Name', key: 'domainName' },
            { label: 'GA (Root)', key: 'gARoot' },
            { label: 'GA (Tenant)', key: 'gATenant' },
            { label: 'FB Pixel (Root)', key: 'fbPixelRoot' },
            { label: 'FB Pixel (Tenant)', key: 'fbPixelTenant' },
            { label: 'TikTok Pixel (Root)', key: 'tiktokPixelRoot' },
            { label: 'TikTok Pixel (Tenant)', key: 'tiktokPixelTenant' },
            { label: 'SEO Clarity (Root)', key: 'seoClarityRoot' },
            { label: 'SEO Clarity (Tenant)', key: 'seoClarityTenant' },
            {
                label: 'Actions',
                key: 'actions',
                body: (row: CustomScriptData) => (
                    <Button
                        size="icon"
                        className="bg-blue-600 text-white hover:bg-blue-700"
                        onClick={() => handleEdit(row)}
                    >
                        <Edit size={16} />
                    </Button>
                ),
            },
        ],
        [handleEdit],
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
                <p>No custom scripts found.</p>
            </div>
        );

    return (
        <Tooltip.Provider delayDuration={200}>
            <div className="rounded-xl bg-white text-center whitespace-nowrap">
                <DataTable
                    value={data}
                    dataKey="custom_script_id"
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
            </div>
        </Tooltip.Provider>
    );
};

export default memo(CustomScriptTableView);
