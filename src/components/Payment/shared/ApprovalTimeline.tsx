import React from 'react';
import { formatTimestamp } from '@/utils/formatters';
import { DetailedWithdrawal } from '@/data/mock/Payment/withdrawalMockData';

interface ApprovalTimelineProps {
    approvalHistory: DetailedWithdrawal['approval_history'];
}

const getStatusColor = (status: string): string => {
    switch (status.toLowerCase()) {
        case 'pending':
            return '#FF9500';
        case 'approved':
        case 'completed':
            return '#61C454';
        case 'rejected':
        case 'failed':
            return '#EC6D62';
        case 'processing':
        case 'checking':
            return '#669AC8';
        default:
            return '#9E9E9E';
    }
};

export const ApprovalTimeline: React.FC<ApprovalTimelineProps> = ({ approvalHistory }) => {
    return (
        <div className="space-y-0">
            {approvalHistory.map((entry, index) => (
                <div key={index} className="relative flex items-start">
                    <div className="relative mr-3 flex-shrink-0" style={{ width: '16px' }}>
                        <div
                            className="relative z-10 h-4 w-4 rounded-full"
                            style={{
                                backgroundColor: getStatusColor(entry.status),
                            }}
                        />

                        {index !== approvalHistory.length - 1 && (
                            <div
                                className="absolute left-1/2 -translate-x-1/2 transform"
                                style={{
                                    backgroundColor: 'var(--300, #E0E0E0)',
                                    width: '1px',
                                    height: '240px',
                                    top: '16px',
                                }}
                            />
                        )}
                    </div>

                    <div
                        className="flex-1"
                        style={{
                            paddingBottom: index !== approvalHistory.length - 1 ? '32px' : '0px',
                        }}
                    >
                        <div className="space-y-1">
                            <div className="flex items-baseline">
                                <span className="w-24 flex-shrink-0 text-xs font-normal text-[#9E9E9E] capitalize">
                                    Status
                                </span>
                                <span
                                    className="text-xs font-medium capitalize"
                                    style={{
                                        color: getStatusColor(entry.status),
                                    }}
                                >
                                    {entry.status}
                                </span>
                            </div>

                            <div className="flex items-baseline">
                                <span className="w-24 flex-shrink-0 text-xs font-normal text-[#9E9E9E] capitalize">
                                    Performed by
                                </span>
                                <span className="text-xs font-medium text-[#424242] capitalize">
                                    Admin: {entry.performed_by}
                                </span>
                            </div>

                            <div className="flex items-baseline">
                                <span className="w-24 flex-shrink-0 text-xs font-normal text-[#9E9E9E] capitalize">
                                    Perform at
                                </span>
                                <span className="text-xs font-medium text-[#424242] capitalize">
                                    {formatTimestamp(entry.performed_at)}
                                </span>
                            </div>

                            <div className="flex items-baseline">
                                <span className="w-24 flex-shrink-0 text-xs font-normal text-[#9E9E9E] capitalize">
                                    Remark
                                </span>
                                <span className="text-xs font-medium text-[#424242] capitalize">
                                    {entry.remark}
                                </span>
                            </div>

                            <div className="flex items-baseline">
                                <span className="w-24 flex-shrink-0 text-xs font-normal text-[#9E9E9E] capitalize">
                                    Device ID
                                </span>
                                <span className="text-xs font-medium text-[#424242] capitalize">
                                    {entry.device_info?.device_id || 'system'}
                                </span>
                            </div>

                            <div className="flex items-baseline">
                                <span className="w-24 flex-shrink-0 text-xs font-normal text-[#9E9E9E] capitalize">
                                    IP Address
                                </span>
                                <span className="text-xs font-medium text-[#424242] capitalize">
                                    {entry.device_info?.ip_address || 'system'}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};
