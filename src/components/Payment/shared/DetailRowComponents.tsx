import React from 'react';
import { Check, X } from 'lucide-react';
import {
    formatAmount,
    formatTimestamp,
    getStatusColor,
    getRiskScoreColor,
    getRiskScoreLabel,
} from '@/utils/formatters';

interface InfoSectionProps {
    title?: string;
    cols?: number;
    children: React.ReactNode;
}

export const InfoSection: React.FC<InfoSectionProps> = ({ title, cols = 5, children }) => (
    <div className="space-y-3">
        {title && <h3 className="text-xs font-semibold text-[#2463EB] uppercase">{title}</h3>}
        <div
            className="grid gap-4"
            style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
        >
            {children}
        </div>
    </div>
);

interface InfoItemProps {
    label: string;
    value: React.ReactNode;
    className?: string;
}

export const InfoItem: React.FC<InfoItemProps> = ({ label, value, className = '' }) => (
    <div className={`flex min-w-0 flex-col space-y-2 ${className}`}>
        <span className="text-xs font-medium text-[#9E9E9E] capitalize">{label}</span>
        <span className="text-xs font-medium break-words text-[#424242] capitalize">{value}</span>
    </div>
);

interface StatusBadgeProps {
    status: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => (
    <span
        className={`inline-flex items-center justify-center rounded-[5px] px-2 py-1 text-xs font-medium ${getStatusColor(status)}`}
    >
        {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
);

interface RiskScoreBadgeProps {
    score: number;
}

export const RiskScoreBadge: React.FC<RiskScoreBadgeProps> = ({ score }) => {
    const label = getRiskScoreLabel(score);
    const colorClass = getRiskScoreColor(score);

    return (
        <span
            className={`inline-flex items-center justify-center gap-2 rounded-[15px] px-[13px] py-[5px] text-xs font-medium ${colorClass}`}
        >
            {label} ({score})
        </span>
    );
};

interface UserBankInfoProps {
    bankName: string;
    accountName: string;
    accountNumber: string;
}

export const UserBankInfo: React.FC<UserBankInfoProps> = ({
    bankName,
    accountName,
    accountNumber,
}) => (
    <div className="space-y-1">
        <div>{bankName}</div>
        <div>{accountName}</div>
        <div>{accountNumber}</div>
    </div>
);

interface SecurityInfoProps {
    ipAddress?: string;
    deviceName?: string;
    deviceId?: string;
    browserFingerprint?: string;
}

export const SecurityInfo: React.FC<SecurityInfoProps> = ({
    ipAddress,
    deviceName,
    deviceId,
    browserFingerprint,
}) => (
    <div className="space-y-1">
        <div className="flex">
            <span className="w-20 text-xs text-[#9E9E9E]">IP:</span>
            <span className="text-xs text-[#616161]">{ipAddress || 'N/A'}</span>
        </div>
        <div className="flex">
            <span className="w-20 text-xs text-[#9E9E9E]">Device:</span>
            <span className="truncate text-xs text-[#616161]">{deviceName || 'N/A'}</span>
        </div>
        <div className="flex">
            <span className="w-20 text-xs text-[#9E9E9E]">ID:</span>
            <span className="truncate text-xs text-[#616161]">{deviceId || 'N/A'}</span>
        </div>
        <div className="flex">
            <span className="w-20 text-xs text-[#9E9E9E]">Browser:</span>
            <span className="truncate text-xs text-[#616161]">{browserFingerprint || 'N/A'}</span>
        </div>
    </div>
);

interface KYCStatusIconProps {
    status: string;
}

export const KYCStatusIcon: React.FC<KYCStatusIconProps> = ({ status }) => {
    return status.toLowerCase() === 'verified' ? (
        <Check className="h-4 w-4 text-green-600" />
    ) : (
        <X className="h-4 w-4 text-red-600" />
    );
};

interface VPNStatusIconProps {
    isVpn: boolean;
}

export const VPNStatusIcon: React.FC<VPNStatusIconProps> = ({ isVpn }) => {
    return isVpn ? (
        <Check className="h-4 w-4 text-green-600" />
    ) : (
        <X className="h-4 w-4 text-red-600" />
    );
};

interface DetailRowHeaderProps {
    withdrawalId: string;
    username: string;
    userTags: string[];
    amount: number;
    currency: string;
    status: string;
    createdAt: number;
    withdrawalType?: string;
    onClose: () => void;
}

export const DetailRowHeader: React.FC<DetailRowHeaderProps> = ({
    withdrawalId,
    username,
    userTags,
    amount,
    currency,
    status,
    createdAt,
    withdrawalType,
    onClose,
}) => (
    <div className="border-b border-gray-200 bg-green-50 px-5 py-3">
        <div className="flex items-center gap-8 self-stretch">
            <div className="flex flex-1 items-center justify-between pr-8">
                <div className="flex min-w-0 flex-col justify-center">
                    <span className="text-xs leading-none text-gray-500">Withdrawal ID</span>
                    <span className="mt-1 text-sm font-medium text-gray-900">
                        {withdrawalId.split('-')[1]?.substring(0, 6)}
                    </span>
                </div>

                <div className="flex min-w-0 flex-col justify-center">
                    <span className="text-xs leading-none text-gray-500">Username</span>
                    <span className="mt-1 text-sm font-medium text-gray-900">{username}</span>
                </div>

                <div className="flex min-w-0 flex-col justify-center">
                    <span className="text-xs leading-none text-gray-500">User Tags</span>
                    <span className="mt-1 truncate text-sm text-gray-900">
                        {userTags.join(', ')}
                    </span>
                </div>

                <div className="flex min-w-0 flex-col justify-center">
                    <span className="text-xs leading-none text-gray-500">Amount</span>
                    <span className="mt-1 text-sm font-medium text-gray-900">
                        {formatAmount(amount, currency)}
                    </span>
                </div>

                <div className="flex min-w-0 flex-col justify-center">
                    <span className="text-xs leading-none text-gray-500">Status</span>
                    <div className="mt-1">
                        <StatusBadge status={status} />
                    </div>
                </div>

                {withdrawalType && (
                    <div className="flex min-w-0 flex-col justify-center">
                        <span className="text-xs leading-none text-gray-500">Type</span>
                        <span className="mt-1 truncate text-sm text-gray-900">
                            {withdrawalType}
                        </span>
                    </div>
                )}

                <div className="flex min-w-0 flex-col justify-center">
                    <span className="text-xs leading-none text-gray-500">Created At</span>
                    <span className="mt-1 text-sm text-gray-900">{formatTimestamp(createdAt)}</span>
                </div>
            </div>

            <button
                onClick={onClose}
                aria-label="Close withdrawal details"
                className="mr-9 ml-4 rotate-180 rounded-[10px] border border-transparent bg-[#669AC833] p-1 text-[#2463EB] transition-transform hover:bg-[#c0d0dd33] hover:text-[#0051ff]"
            >
                <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                >
                    <polyline points="6,9 12,15 18,9"></polyline>
                </svg>
            </button>
        </div>
    </div>
);

interface ApprovedByInfoProps {
    approvedBy?: string;
    approvedAt?: number;
}

export const ApprovedByInfo: React.FC<ApprovedByInfoProps> = ({ approvedBy, approvedAt }) => {
    if (!approvedBy) return <>N/A</>;

    return (
        <div className="space-y-1">
            <div>Admin.{approvedBy}</div>
            <div>{formatTimestamp(approvedAt || 0)}</div>
        </div>
    );
};
