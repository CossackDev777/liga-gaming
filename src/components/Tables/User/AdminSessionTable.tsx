'use client';

import React, { FC, useState, useRef, useEffect, useCallback } from 'react';
import { Eye, LogOut } from 'lucide-react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Paginator } from 'primereact/paginator';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import ViewColumnOption from '@/components/ViewOption/viewColumnOption';
import ConfirmDialog from '@/components/Dialog/ConfirmDialog';

import '@/styles/datatable-custom.css';
import { AppDispatch, RootState } from '@/lib/store';
import {
    ProcessedAdminSession,
    setCurrentAdmin,
    clearSessions,
    removeSessionOptimistic,
    setLoading,
    setError,
    setSessions,
    processSessionData,
} from '@/lib/store/slices/tableSlices/User/adminSessionTableSlice';
import { fetchAdminSessions, terminateAdminSession } from '@/data/api/User/adminManagementTable';
import { AdminSession } from '@/data/mock/User/adminTableData';

interface Props {
    adminId: string;
    currentPage?: number;
    totalCount?: number;
    rowsPerPage?: number;
    onPageChange?: (newPage: number, rowsPerPage: number) => void;
}

interface PaginatorEvent {
    first?: number;
    rows: number;
    page?: number;
}

interface AdminSessionList {
    admin_id: string;
    sessions: AdminSession[];
    totla_sessions: number;
    timestamp: number;
    request_id: number;
}

const columns = [
    { key: 'sessionId', label: 'Session ID' },
    { key: 'ip', label: 'IP Address' },
    { key: 'device', label: 'Device Info' },
    { key: 'location', label: 'Location' },
    { key: 'lastActivity', label: 'Last Activity' },
    { key: 'action', label: 'Action' },
    { key: 'eye', label: '' },
];

const AdminSessionManagement: FC<Props> = ({
    adminId,
    currentPage: propCurrentPage = 1,
    totalCount: propTotalCount,
    rowsPerPage: propRowsPerPage = 10,
    onPageChange,
}) => {
    const dispatch = useDispatch<AppDispatch>();
    const { sessions, loading, error, currentAdminId } = useSelector(
        (state: RootState) => state.adminSessions,
    );

    const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>(
        Object.fromEntries(columns.map((col) => [col.key, true])),
    );
    const [showDropdown, setShowDropdown] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    const [currentPage, setCurrentPage] = useState(propCurrentPage);
    const [rowsPerPage, setRowsPerPage] = useState(propRowsPerPage);

    const [showTerminateDialog, setShowTerminateDialog] = useState(false);
    const [sessionToTerminate, setSessionToTerminate] = useState<ProcessedAdminSession | null>(
        null,
    );

    const loadAdminSessions = useCallback(async () => {
        if (!adminId) {
            dispatch(setError('Missing tenant ID or admin ID'));
            return;
        }

        dispatch(setLoading(true));
        dispatch(setError(null));

        try {
            const data = (await fetchAdminSessions({
                adminId,
                include_expired: false,
                limit: 50,
            })) as AdminSessionList;

            if (!data.sessions || !Array.isArray(data.sessions)) {
                throw new Error('Invalid response format: sessions not found or not an array');
            }

            const processedSessions = processSessionData(data.sessions);

            dispatch(
                setSessions({
                    sessions: processedSessions,
                    adminId,
                }),
            );
        } catch (err) {
            const errorMessage =
                err instanceof Error ? err.message : 'Failed to fetch admin sessions';
            dispatch(setError(errorMessage));
            console.error('Error loading admin sessions:', err);
        } finally {
            dispatch(setLoading(false));
        }
    }, [dispatch, adminId]);

    const toggleOption = (key: string) => {
        setCheckedItems((prev) => ({
            ...prev,
            [key]: !prev[key],
        }));
    };

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setShowDropdown(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
        if (adminId && currentAdminId !== adminId) {
            dispatch(setCurrentAdmin({ adminId }));
        }
    }, [dispatch, adminId, currentAdminId]);

    useEffect(() => {
        if (adminId && currentAdminId === adminId) {
            loadAdminSessions();
        }
    }, [adminId, currentAdminId, loadAdminSessions]);

    useEffect(() => {
        if (error) {
            toast.error(error);
        }
    }, [error]);

    useEffect(() => {
        return () => {
            dispatch(clearSessions());
        };
    }, [dispatch]);

    const TableEyeOptions = () => (
        <div className="relative inline-block" ref={dropdownRef}>
            <button onClick={() => setShowDropdown((prev) => !prev)}>
                <Eye className="mx-auto h-4 w-4 text-[#2463EB]" />
            </button>
            {showDropdown && (
                <div className="absolute right-0 z-50 mt-2 w-[200px] bg-white">
                    <ViewColumnOption
                        options={columns}
                        checkedItems={checkedItems}
                        onToggle={toggleOption}
                    />
                </div>
            )}
        </div>
    );

    const formatDateTime = (input: string | number) => {
        if (!input) return '-';
        const date = new Date(input);
        return new Intl.DateTimeFormat('en-GB', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
        }).format(date);
    };

    const renderActions = (rowData: ProcessedAdminSession) => {
        const handleTerminateClick = () => {
            setSessionToTerminate(rowData);
            setShowTerminateDialog(true);
        };

        return (
            <button
                onClick={handleTerminateClick}
                className="flex h-[30px] cursor-pointer items-center justify-center gap-[10px] rounded-[7px] bg-[#dc2626] px-[10px] py-[6px] text-sm font-medium text-white transition-colors hover:bg-[#b91c1c]"
            >
                <LogOut size={16} className="stroke-white" />
                Terminate
            </button>
        );
    };

    const handleConfirmTerminate = async () => {
        if (!sessionToTerminate || !adminId) return;

        setShowTerminateDialog(false);

        const terminatingToast = toast.loading('Terminating admin session...');

        try {
            await terminateAdminSession(adminId, sessionToTerminate.sessionId);

            toast.update(terminatingToast, {
                render: 'Admin session terminated successfully',
                type: 'success',
                isLoading: false,
                autoClose: 3000,
            });
        } catch (err) {
            loadAdminSessions();

            toast.update(terminatingToast, {
                render: err instanceof Error ? err.message : 'Failed to terminate session',
                type: 'error',
                isLoading: false,
                autoClose: 5000,
            });
        } finally {
            dispatch(removeSessionOptimistic(sessionToTerminate.id));
            setSessionToTerminate(null);
        }
    };

    const handleCancelTerminate = () => {
        setShowTerminateDialog(false);
        setSessionToTerminate(null);
    };

    const renderSessionId = (sessionId: string) => (
        <span className="block max-w-[120px] truncate font-mono text-sm" title={sessionId}>
            {sessionId.slice(0, 8)}...{sessionId.slice(-4)}
        </span>
    );

    const handlePageChange = (e: PaginatorEvent) => {
        const newPage = Math.floor((e.first ?? 0) / e.rows) + 1;
        const newRowsPerPage = e.rows;

        setCurrentPage(newPage);
        setRowsPerPage(newRowsPerPage);

        if (onPageChange) {
            onPageChange(newPage, newRowsPerPage);
        }
    };

    const totalCount = propTotalCount || sessions.length;

    if (loading) {
        return (
            <div className="p-8 text-center">
                <div className="mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
                <p className="mt-2 text-gray-600">Loading admin sessions...</p>
            </div>
        );
    }

    if (!loading && sessions.length === 0) {
        return (
            <div className="p-8 text-center text-gray-500">
                <p>No active admin sessions found.</p>
            </div>
        );
    }

    return (
        <div className="rounded-[15px] bg-white text-left whitespace-nowrap">
            <DataTable
                value={sessions}
                dataKey="id"
                tableStyle={{ minWidth: '80rem' }}
                className="custom-pagination custom-td-padding custom-column-gap overflow-hidden rounded-[15px]"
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
                            rowsPerPageOptions={[5, 10, 25]}
                            template="PrevPageLink PageLinks NextPageLink RowsPerPageDropdown"
                            onPageChange={handlePageChange}
                        />
                    </div>
                }
            >
                {checkedItems.sessionId && (
                    <Column
                        header="Session ID"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={(row: ProcessedAdminSession) => renderSessionId(row.sessionId)}
                    />
                )}

                {checkedItems.ip && (
                    <Column
                        field="ip"
                        header="IP Address"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                    />
                )}

                {checkedItems.device && (
                    <Column
                        header="Device Info"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={(row: ProcessedAdminSession) => <div>{row.device}</div>}
                    />
                )}

                {checkedItems.location && (
                    <Column
                        field="location"
                        header="Location"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                    />
                )}

                {checkedItems.lastActivity && (
                    <Column
                        header="Last Activity"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={(row: ProcessedAdminSession) => formatDateTime(row.lastActivity)}
                    />
                )}

                {checkedItems.action && (
                    <Column
                        header="Logout User"
                        headerClassName="text-center py-[15px]"
                        bodyClassName="text-center py-[15px]"
                        body={renderActions}
                    />
                )}

                {checkedItems.eye && (
                    <Column
                        header={<TableEyeOptions />}
                        headerClassName="text-center py-[15px]"
                        bodyClassName="text-center py-[15px]"
                    />
                )}
            </DataTable>

            <ConfirmDialog
                open={showTerminateDialog}
                onConfirm={handleConfirmTerminate}
                onCancel={handleCancelTerminate}
                message={
                    sessionToTerminate
                        ? `Are you sure you want to terminate this admin session? The admin will be logged out immediately from IP: ${sessionToTerminate.ip}`
                        : 'Are you sure you want to terminate this admin session?'
                }
            />
        </div>
    );
};

export default React.memo(AdminSessionManagement);
