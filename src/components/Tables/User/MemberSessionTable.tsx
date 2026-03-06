'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Eye, LogOut } from 'lucide-react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Paginator } from 'primereact/paginator';
import { toast } from 'react-toastify';
import { useDispatch, useSelector } from 'react-redux';
import ViewColumnOption from '@/components/ViewOption/viewColumnOption';
import ConfirmDialog from '@/components/Dialog/ConfirmDialog';
import {
    setUserId,
    setCurrentPage,
    setRowsPerPage,
    setLoading,
    setError,
    setSessionsWithCount,
    removeSession,
} from '@/lib/store/slices/tableSlices/User/sessionManagementTableSlice';
import {
    fetchMemberSessions,
    terminateMemberSession,
    Session,
} from '@/data/api/User/memberSessionTable';
import { RootState, AppDispatch } from '@/lib/store';

import '@/styles/datatable-custom.css';

interface Props {
    userId: string;
    currentPage?: number;
    totalCount?: number;
    rowsPerPage?: number;
    onPageChange?: (newPage: number, rowsPerPage: number) => void;
}

interface TransformedSession {
    id: string;
    ip: string;
    userAgent: string;
    device: string;
    location: string;
    lastActivity: number;
    isMobile: boolean;
    originalSession: Session;
}

const columns = [
    { key: 'ip', label: 'IP Address' },
    { key: 'userAgent', label: 'User Agent' },
    { key: 'device', label: 'Device Info' },
    { key: 'location', label: 'Location' },
    { key: 'lastActivity', label: 'Last Activity' },
    { key: 'isMobile', label: 'Mobile' },
    { key: 'action', label: 'Action' },
    { key: 'eye', label: '' },
];

function transformSessionData(session: Session): TransformedSession {
    return {
        id: session.session_id,
        ip: session.ip_address,
        userAgent: session.user_agent,
        device: `${session.device_info.device} (${session.device_info.os} ${session.device_info.os_version})`,
        location: `${session.location.city}, ${session.location.country}`,
        lastActivity: session.last_activity * 1000,
        isMobile: session.is_mobile,
        originalSession: session,
    };
}

export default function UserSessionManagement({
    userId,
    totalCount: propTotalCount,
    onPageChange,
}: Props) {
    const dispatch = useDispatch<AppDispatch>();

    const { sessions, loading, error, currentPage, rowsPerPage, totalCount } = useSelector(
        (state: RootState) => state.sessionTable,
    );

    const [terminatingSession, setTerminatingSession] = useState<string | null>(null);
    const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>(
        Object.fromEntries(columns.map((col) => [col.key, true])),
    );
    const [showDropdown, setShowDropdown] = useState(false);
    const [showConfirmDialog, setShowConfirmDialog] = useState(false);
    const [sessionToTerminate, setSessionToTerminate] = useState<TransformedSession | null>(null);
    const dropdownRef = useRef<HTMLDivElement>(null);

    const transformedSessions = sessions.map(transformSessionData);

    const loadSessions = useCallback(async () => {
        if (!userId) return;

        dispatch(setLoading(true));
        dispatch(setError(null));

        try {
            const response = await fetchMemberSessions({
                userId,
            });

            dispatch(
                setSessionsWithCount({
                    sessions: response.sessions,
                    totalCount: response.total_count || response.sessions.length,
                }),
            );
        } catch (err: unknown) {
            console.error('Error loading sessions:', err);
            const errorMessage = err instanceof Error ? err.message : 'Failed to fetch sessions';
            dispatch(setError(errorMessage));
        } finally {
            dispatch(setLoading(false));
        }
    }, [dispatch, userId]);

    useEffect(() => {
        console.log('Session Management - User ID:', userId);
        if (userId) {
            dispatch(setUserId(userId));
        }
    }, [dispatch, userId]);

    useEffect(() => {
        loadSessions();
    }, [loadSessions]);

    const toggleOption = (key: string) => {
        setCheckedItems((prev) => ({
            ...prev,
            [key]: !prev[key],
        }));
    };

    const handlePageChange = (newPage: number, newRowsPerPage: number) => {
        if (newRowsPerPage !== rowsPerPage) {
            dispatch(setRowsPerPage(newRowsPerPage));
            dispatch(setCurrentPage(1));
        } else {
            dispatch(setCurrentPage(newPage));
        }

        if (onPageChange) {
            onPageChange(newPage, newRowsPerPage);
        }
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

    const handleLogoutClick = (rowData: TransformedSession) => {
        setSessionToTerminate(rowData);
        setShowConfirmDialog(true);
    };

    const confirmLogout = async () => {
        if (!sessionToTerminate || !userId) {
            console.error('Missing required data for session termination');
            return;
        }

        setShowConfirmDialog(false);
        setTerminatingSession(sessionToTerminate.id);

        try {
            console.log('Terminating session:', sessionToTerminate.id, 'user:', userId);
            await terminateMemberSession(userId, sessionToTerminate.id);

            dispatch(removeSession(sessionToTerminate.id));

            toast.success(
                `Session from ${sessionToTerminate.ip} has been successfully terminated!`,
                {
                    position: 'top-right',
                    autoClose: 3000,
                    hideProgressBar: false,
                    closeOnClick: true,
                    pauseOnHover: true,
                },
            );
        } catch (err: unknown) {
            console.error('Failed to terminate session:', err);
            const errorMessage = err instanceof Error ? err.message : 'Failed to terminate session';
            dispatch(setError(errorMessage));
            toast.error(errorMessage, {
                position: 'top-right',
                autoClose: 5000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
            });
        } finally {
            setTerminatingSession(null);
            setSessionToTerminate(null);
        }
    };

    const cancelLogout = () => {
        setShowConfirmDialog(false);
        setSessionToTerminate(null);
    };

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

    const renderActions = (rowData: TransformedSession) => {
        const isTerminating = terminatingSession === rowData.id;

        return (
            <button
                onClick={() => handleLogoutClick(rowData)}
                disabled={isTerminating}
                className={`flex h-[30px] cursor-pointer items-center justify-center gap-[10px] rounded-[7px] px-[10px] py-[6px] text-sm font-medium text-white transition-colors ${
                    isTerminating
                        ? 'cursor-not-allowed bg-gray-400'
                        : 'bg-[#dc2626] hover:bg-[#b91c1c]'
                }`}
            >
                <LogOut size={16} className="stroke-white" />
                {isTerminating ? 'Terminating...' : 'Logout'}
            </button>
        );
    };

    const renderMobileStatus = (isMobile: boolean) => (
        <span className={`px-3 py-1 text-xs ${isMobile ? 'text-green-600' : 'text-red-500'}`}>
            {isMobile ? 'True' : 'False'}
        </span>
    );

    const actualTotalCount = propTotalCount || totalCount || transformedSessions.length;

    if (loading) {
        return <div className="p-8 text-center text-gray-500">Loading sessions...</div>;
    }

    if (error) {
        return (
            <div className="p-8 text-center text-red-500">
                <p>Error: {error}</p>
                <button
                    onClick={loadSessions}
                    className="mt-4 rounded bg-blue-500 px-4 py-2 text-white hover:bg-blue-600"
                >
                    Retry
                </button>
            </div>
        );
    }

    if (transformedSessions.length === 0) {
        return (
            <div className="p-8 text-center text-gray-500">
                <p>No session data found.</p>
                <button
                    onClick={loadSessions}
                    className="mt-4 rounded bg-blue-500 px-4 py-2 text-white hover:bg-blue-600"
                >
                    Refresh
                </button>
            </div>
        );
    }

    return (
        <>
            <div className="rounded-[15px] bg-white text-center whitespace-nowrap">
                <DataTable
                    value={transformedSessions}
                    dataKey="id"
                    tableStyle={{ minWidth: '60rem' }}
                    className="custom-td-padding custom-pagination overflow-hidden rounded-[15px]"
                    first={(currentPage - 1) * rowsPerPage}
                    rows={rowsPerPage}
                    totalRecords={actualTotalCount}
                    footer={
                        <div className="float-right w-[100%] rounded-b-[15px] border border-t-0 border-gray-200">
                            <Paginator
                                className="float-right mr-3"
                                first={(currentPage - 1) * rowsPerPage}
                                rows={rowsPerPage}
                                totalRecords={actualTotalCount}
                                rowsPerPageOptions={[5, 10, 25]}
                                template="PrevPageLink PageLinks NextPageLink RowsPerPageDropdown"
                                onPageChange={(e) => {
                                    const newPage = Math.floor((e.first ?? 0) / e.rows) + 1;
                                    handlePageChange(newPage, e.rows);
                                }}
                            />
                        </div>
                    }
                >
                    {checkedItems.ip && (
                        <Column
                            field="ip"
                            header="IP Address"
                            sortable
                            headerClassName="py-[15px]"
                            bodyClassName="py-[15px]"
                        />
                    )}

                    {checkedItems.userAgent && (
                        <Column
                            header="User Agent"
                            headerClassName="py-[15px]"
                            bodyClassName="py-[15px]"
                            body={(row: TransformedSession) => (
                                <span
                                    className="block max-w-[200px] truncate text-sm"
                                    title={row.userAgent}
                                >
                                    {row.userAgent}
                                </span>
                            )}
                        />
                    )}

                    {checkedItems.device && (
                        <Column
                            field="device"
                            header="Device Info"
                            sortable
                            headerClassName="py-[15px]"
                            bodyClassName="py-[15px]"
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
                            sortable
                            headerClassName="py-[15px]"
                            bodyClassName="py-[15px]"
                            body={(row: TransformedSession) => formatDateTime(row.lastActivity)}
                        />
                    )}

                    {checkedItems.isMobile && (
                        <Column
                            header="Mobile"
                            headerClassName="py-[15px] text-center"
                            bodyClassName="py-[15px] text-center"
                            body={(row: TransformedSession) => renderMobileStatus(row.isMobile)}
                        />
                    )}

                    {checkedItems.action && (
                        <Column
                            header="Logout User"
                            headerClassName="py-[15px]"
                            bodyClassName="py-[15px]"
                            body={renderActions}
                        />
                    )}

                    {checkedItems.eye && (
                        <Column
                            header={<TableEyeOptions />}
                            headerClassName="text-center py-[15px]"
                            bodyClassName="py-[15px]"
                        />
                    )}
                </DataTable>
            </div>

            <ConfirmDialog
                open={showConfirmDialog}
                onConfirm={confirmLogout}
                onCancel={cancelLogout}
                message={
                    sessionToTerminate
                        ? `Are you sure you want to terminate the session from IP address "${sessionToTerminate.ip}"? This will immediately log out the user from this session.`
                        : 'Are you sure you want to terminate this session?'
                }
            />
        </>
    );
}
