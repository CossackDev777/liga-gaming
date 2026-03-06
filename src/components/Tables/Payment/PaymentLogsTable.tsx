'use client';

import React, { useState, useRef } from 'react';
import { useDispatch } from 'react-redux';
import { toast } from 'react-toastify';
import { ChevronDown } from 'lucide-react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Paginator } from 'primereact/paginator';
import { AuditLogEntry } from '@/data/api/Payment/paymentLogsTable';
import { openModal as openRemarkModal } from '@/lib/store/slices/modalSlices/Payment/paymentLogsModalSlice';

interface PaymentLogsTableProps {
    tenantId: string | null;
    logs: AuditLogEntry[];
    loading: boolean;
    currentPage: number;
    totalCount: number;
    rowsPerPage: number;
    onPageChange: (page: number, rowsPerPage: number) => void;
}

interface TransformedLog {
    id: string;
    logId: string;
    depositId: string | null;
    withdrawalId: string | null;
    transactionStatus: string | null;
    playerUsername: string | null;
    operatorName: string;
    occurredAt: number;
    actionType: string;
    before: Record<string, unknown>;
    after: Record<string, unknown>;
    adminRemark: string;
    systemReason: string;
    ipAddress: string;
    deviceName: string;
    deviceId: string;
    browserFingerprint: string;
    tenantId: string;
    originalLog: AuditLogEntry;
}

function extractDepositId(log: AuditLogEntry): string | null {
    const after = log.after as Record<string, unknown>;
    const before = log.before as Record<string, unknown>;
    return (after?.deposit_id as string) || (before?.deposit_id as string) || null;
}

function extractWithdrawalId(log: AuditLogEntry): string | null {
    const after = log.after as Record<string, unknown>;
    const before = log.before as Record<string, unknown>;
    return (after?.withdrawal_id as string) || (before?.withdrawal_id as string) || null;
}

function extractTransactionStatus(log: AuditLogEntry): string | null {
    const after = log.after as Record<string, unknown>;
    const before = log.before as Record<string, unknown>;
    return (after?.status as string) || (before?.status as string) || null;
}

function extractPlayerUsername(log: AuditLogEntry): string | null {
    const after = log.after as Record<string, unknown>;
    const before = log.before as Record<string, unknown>;
    return (after?.player_username as string) || (before?.player_username as string) || null;
}

function getStatusColor(status: string): string {
    const statusLower = status.toLowerCase();
    switch (statusLower) {
        case 'completed':
        case 'approved':
            return 'bg-green-100 text-green-800';
        case 'pending':
        case 'pending_approval':
        case 'processing':
            return 'bg-yellow-100 text-yellow-800';
        case 'failed':
        case 'rejected':
        case 'blocked':
            return 'bg-red-100 text-red-800';
        default:
            return 'bg-gray-100 text-gray-800';
    }
}

function transformLogData(log: AuditLogEntry, tenantId: string): TransformedLog {
    return {
        id: log.audit_id,
        logId: log.audit_id.split('-')[1]?.substring(0, 6) || log.audit_id.substring(0, 6),
        depositId: extractDepositId(log),
        withdrawalId: extractWithdrawalId(log),
        transactionStatus: extractTransactionStatus(log),
        playerUsername: extractPlayerUsername(log),
        operatorName: log.username || '-',
        occurredAt: log.occurred_at,
        actionType: log.action_type,
        before: log.before || {},
        after: log.after || {},
        adminRemark: log.admin_remark || '',
        systemReason: log.system_reason || '',
        ipAddress: log.ip_address || '-',
        deviceName: log.device_name || '-',
        deviceId: log.device_id || '-',
        browserFingerprint: log.browser_fingerprint || '-',
        tenantId: tenantId,
        originalLog: log,
    };
}

export default function PaymentLogsTable({
    tenantId,
    logs,
    loading,
    currentPage,
    totalCount,
    rowsPerPage,
    onPageChange,
}: PaymentLogsTableProps) {
    const dispatch = useDispatch();
    const [expandedRow, setExpandedRow] = useState<string | null>(null);
    const [showFullRemark, setShowFullRemark] = useState<string | null>(null);
    const [overlayPosition, setOverlayPosition] = useState({ top: 0, left: 0 });
    const tableRef = useRef<HTMLDivElement>(null);

    const first = (currentPage - 1) * rowsPerPage;

    const transformedLogs = logs
        .filter((log) => log && log.audit_id)
        .map((log) => transformLogData(log, tenantId || ''));

    const calculateOverlayPosition = (rowElement: HTMLElement) => {
        if (!tableRef.current || !rowElement) return { top: 0, left: 0 };

        const tableContainer = tableRef.current;
        const tableRect = tableContainer.getBoundingClientRect();
        const rowRect = rowElement.getBoundingClientRect();

        const relativeTop = rowRect.top - tableRect.top + tableContainer.scrollTop;

        return {
            top: relativeTop,
            left: 0,
        };
    };

    const formatTimestamp = (timestamp: number) => {
        if (!timestamp) return '-';
        const date = new Date(timestamp * 1000);
        const dateStr = date.toLocaleDateString('en-CA');
        const timeStr = date.toLocaleTimeString('en-GB', {
            hour12: false,
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
        });
        return `${dateStr} ${timeStr}`;
    };

    const truncateText = (text: string, maxLength: number = 50) => {
        if (!text) return '';
        if (text.length <= maxLength) return text;
        return text.substring(0, maxLength) + '...';
    };

    const formatObject = (obj: Record<string, unknown>) => {
        if (!obj || Object.keys(obj).length === 0) {
            return '{}';
        }
        return JSON.stringify(obj, null, 2);
    };

    const renderLogId = (row: TransformedLog) => {
        return <span className="text-sm text-gray-900">{row.logId}</span>;
    };

    const renderTransactionId = (row: TransformedLog) => {
        if (row.depositId) {
            return <span className="text-sm text-gray-900">{row.depositId}</span>;
        }
        if (row.withdrawalId) {
            return <span className="text-sm text-gray-900">{row.withdrawalId}</span>;
        }
        return <span className="text-sm text-gray-400">-</span>;
    };

    const renderTransactionStatus = (row: TransformedLog) => {
        if (!row.transactionStatus) {
            return <span className="text-sm text-gray-400">-</span>;
        }

        return (
            <span
                className={`inline-block rounded-[5px] px-[13px] py-[5px] text-xs font-medium ${getStatusColor(row.transactionStatus)}`}
            >
                {row.transactionStatus.replace(/_/g, ' ')}
            </span>
        );
    };

    const renderPlayerUsername = (row: TransformedLog) => {
        if (!row.playerUsername) {
            return <span className="text-sm text-gray-400">-</span>;
        }
        return <span className="text-sm text-gray-900">{row.playerUsername}</span>;
    };

    const renderOperatorName = (row: TransformedLog) => {
        return <span className="text-sm text-gray-900">{row.operatorName}</span>;
    };

    const renderCreatedAt = (row: TransformedLog) => {
        return <span className="text-sm text-gray-900">{formatTimestamp(row.occurredAt)}</span>;
    };

    const renderEvent = (row: TransformedLog) => {
        const eventName = row.actionType
            .replace(/_/g, ' ')
            .toLowerCase()
            .replace(/\b\w/g, (l: string) => l.toUpperCase());
        return <span className="text-sm text-gray-900">{eventName}</span>;
    };

    const renderActions = (row: TransformedLog) => {
        const handleActionClick = async (e: React.MouseEvent) => {
            e.preventDefault();
            e.stopPropagation();

            const buttonElement = e.currentTarget as HTMLElement;
            const rowElement = buttonElement.closest('tr');
            if (rowElement) {
                const position = calculateOverlayPosition(rowElement);
                setOverlayPosition(position);
            }

            setExpandedRow(row.id);
        };

        return (
            <div>
                <button
                    type="button"
                    onClick={handleActionClick}
                    className="ml-4 flex items-center justify-center rounded-[10px] border border-transparent bg-[#669AC833] p-1 text-[#2463EB] transition-transform hover:bg-[#c0d0dd33] hover:text-[#0051ff]"
                    aria-label="Expand log details"
                >
                    <ChevronDown className="h-4 w-4" />
                </button>
            </div>
        );
    };

    const handleCloseOverlay = () => {
        setExpandedRow(null);
    };

    const renderExpandedOverlay = () => {
        if (!expandedRow) return null;

        const row = transformedLogs.find((r) => r.id === expandedRow);
        if (!row) return null;

        const isRemarkTruncated = row.adminRemark && row.adminRemark.length > 60;
        const isShowingFull = showFullRemark === row.id;

        const handleReadClick = () => {
            if (isShowingFull) {
                setShowFullRemark(null);
            } else {
                setShowFullRemark(row.id);
            }
        };

        const handleEditClick = () => {
            if (!tenantId) {
                toast.error('No tenant selected');
                return;
            }

            dispatch(
                openRemarkModal({
                    mode: 'edit',
                    logId: row.id,
                    currentRemark: row.adminRemark || '',
                    tenantId: tenantId,
                }),
            );
        };

        const handleAddClick = () => {
            if (!tenantId) {
                toast.error('No tenant selected');
                return;
            }

            dispatch(
                openRemarkModal({
                    mode: 'add',
                    logId: row.id,
                    tenantId: tenantId,
                }),
            );
        };

        return (
            <div
                className="absolute z-50 rounded-lg border border-gray-200 bg-white shadow-2xl"
                style={{
                    top: overlayPosition.top,
                    left: 0,
                    right: 0,
                    maxHeight: '80vh',
                    overflow: 'auto',
                }}
            >
                {/* Header with all column data */}
                <div className="border-b border-gray-200 bg-white p-5">
                    <div className="grid grid-cols-8 gap-4">
                        {/* Log ID */}
                        <div>
                            <div className="text-xs text-gray-500">Log ID</div>
                            <div className="text-sm font-medium text-gray-900">{row.logId}</div>
                        </div>

                        {/* Deposit/Withdrawal ID */}
                        <div>
                            <div className="text-xs text-gray-500">Deposit ID / Withdrawal ID</div>
                            <div className="text-sm font-medium text-gray-900">
                                {row.depositId || row.withdrawalId || '-'}
                            </div>
                        </div>

                        {/* Transaction Status */}
                        <div>
                            <div className="text-xs text-gray-500">Transaction Status</div>
                            <div className="mt-1">
                                {row.transactionStatus ? (
                                    <span
                                        className={`inline-block rounded-[5px] px-[13px] py-[5px] text-xs font-medium ${getStatusColor(row.transactionStatus)}`}
                                    >
                                        {row.transactionStatus.replace(/_/g, ' ')}
                                    </span>
                                ) : (
                                    <span className="text-sm text-gray-400">-</span>
                                )}
                            </div>
                        </div>

                        {/* Player Username */}
                        <div>
                            <div className="text-xs text-gray-500">Player Username</div>
                            <div className="text-sm font-medium text-gray-900">
                                {row.playerUsername || '-'}
                            </div>
                        </div>

                        {/* Operator Name */}
                        <div>
                            <div className="text-xs text-gray-500">Operator Name</div>
                            <div className="text-sm font-medium text-gray-900">
                                {row.operatorName}
                            </div>
                        </div>

                        {/* Created At */}
                        <div>
                            <div className="text-xs text-gray-500">Created At</div>
                            <div className="text-sm font-medium text-gray-900">
                                {formatTimestamp(row.occurredAt)}
                            </div>
                        </div>

                        {/* Event */}
                        <div>
                            <div className="text-xs text-gray-500">Event</div>
                            <div className="text-sm font-medium text-gray-900">
                                {row.actionType
                                    .replace(/_/g, ' ')
                                    .toLowerCase()
                                    .replace(/\b\w/g, (l: string) => l.toUpperCase())}
                            </div>
                        </div>

                        {/* Close button */}
                        <div className="flex items-start justify-end">
                            <button
                                onClick={handleCloseOverlay}
                                className="text-xl text-gray-400 hover:text-gray-600"
                                aria-label="Close details"
                            >
                                ✕
                            </button>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-4 gap-6 p-5">
                    {/* Before Action */}
                    <div>
                        <h4 className="mb-2 text-sm font-medium text-gray-700">Before Action</h4>
                        <div className="text-xs">
                            {Object.keys(row.before).length === 0 ? (
                                <span className="text-gray-400">{'{}'}</span>
                            ) : (
                                <pre className="overflow-auto rounded bg-gray-50 p-2 whitespace-pre-wrap text-gray-900">
                                    {formatObject(row.before)}
                                </pre>
                            )}
                        </div>
                    </div>

                    {/* After Action */}
                    <div>
                        <h4 className="mb-2 text-sm font-medium text-gray-700">After Action</h4>
                        <div className="text-xs">
                            {Object.keys(row.after).length === 0 ? (
                                <span className="text-gray-400">-</span>
                            ) : (
                                <pre className="overflow-auto rounded bg-gray-50 p-2 whitespace-pre-wrap text-gray-900">
                                    {formatObject(row.after)}
                                </pre>
                            )}
                        </div>
                    </div>

                    {/* Remark */}
                    <div>
                        <h4 className="mb-2 text-sm font-medium text-gray-700">Remark</h4>
                        <div className="space-y-1">
                            {row.systemReason && (
                                <div className="mb-2">
                                    <span className="text-xs text-gray-500">System: </span>
                                    <p className="text-xs text-gray-700">{row.systemReason}</p>
                                </div>
                            )}
                            {row.adminRemark ? (
                                <>
                                    <p className="text-xs text-gray-900">
                                        {isShowingFull || !isRemarkTruncated
                                            ? row.adminRemark
                                            : truncateText(row.adminRemark, 60)}
                                    </p>
                                    <div className="space-y-0">
                                        {isRemarkTruncated && (
                                            <>
                                                <button
                                                    onClick={handleReadClick}
                                                    className="text-xs text-blue-600 hover:text-blue-800"
                                                >
                                                    {isShowingFull ? 'Hide' : 'Read'}
                                                </button>
                                                <br />
                                            </>
                                        )}
                                        <button
                                            onClick={handleEditClick}
                                            className="text-xs text-blue-600 underline hover:text-blue-800"
                                        >
                                            Edit
                                        </button>
                                    </div>
                                </>
                            ) : (
                                <button
                                    onClick={handleAddClick}
                                    className="text-xs text-blue-600 underline hover:text-blue-800"
                                >
                                    + Add
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Security Info */}
                    <div>
                        <h4 className="mb-2 text-sm font-medium text-gray-700">Security Info</h4>
                        <div className="space-y-1 text-xs">
                            <div className="flex">
                                <span className="w-20 flex-shrink-0 text-[#9E9E9E]">IP:</span>
                                <span className="text-black">{row.ipAddress}</span>
                            </div>
                            <div className="flex">
                                <span className="w-20 flex-shrink-0 text-[#9E9E9E]">Device:</span>
                                <span className="text-black">
                                    {truncateText(row.deviceName, 25)}
                                </span>
                            </div>
                            <div className="flex">
                                <span className="w-20 flex-shrink-0 text-[#9E9E9E]">ID:</span>
                                <span className="text-black">{truncateText(row.deviceId, 20)}</span>
                            </div>
                            <div className="flex">
                                <span className="w-20 flex-shrink-0 text-[#9E9E9E]">Browser:</span>
                                <span className="text-black">
                                    {truncateText(row.browserFingerprint, 20)}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    if (loading) {
        return (
            <div className="p-8 text-center">
                <div className="mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
                <p className="mt-2 text-gray-600">Loading payment logs...</p>
            </div>
        );
    }

    if (logs.length === 0) {
        return (
            <div className="p-8 text-center text-gray-500">
                <p>No payment logs found.</p>
            </div>
        );
    }

    return (
        <div className="relative space-y-4" ref={tableRef}>
            <div className="rounded-[15px] bg-white text-left whitespace-nowrap">
                <DataTable
                    value={transformedLogs}
                    dataKey="id"
                    tableStyle={{ minWidth: '100rem' }}
                    rowClassName={() => 'h-14 border-b'}
                    className="custom-td-padding custom-pagination overflow-hidden rounded-[15px]"
                    footer={
                        <div className="float-right w-[100%] rounded-b-[15px] border border-t-0 border-gray-200">
                            <Paginator
                                className="float-right mr-3"
                                first={first}
                                rows={rowsPerPage}
                                totalRecords={totalCount}
                                rowsPerPageOptions={[5, 10, 25, 50]}
                                template="PrevPageLink PageLinks NextPageLink RowsPerPageDropdown"
                                onPageChange={(e) => {
                                    const newPage = Math.floor((e.first ?? 0) / e.rows) + 1;
                                    onPageChange(newPage, e.rows);
                                }}
                            />
                        </div>
                    }
                >
                    <Column
                        header="Log ID"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={renderLogId}
                    />

                    <Column
                        header="Deposit ID / Withdrawal ID"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={renderTransactionId}
                    />

                    <Column
                        header="Transaction Status"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={renderTransactionStatus}
                    />

                    <Column
                        header="Player Username"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={renderPlayerUsername}
                    />

                    <Column
                        header="Operator Name"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={renderOperatorName}
                    />

                    <Column
                        header="Created At"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={renderCreatedAt}
                    />

                    <Column
                        header="Event"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={renderEvent}
                    />

                    <Column
                        header=""
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={renderActions}
                    />
                </DataTable>
            </div>

            {renderExpandedOverlay()}
        </div>
    );
}
