'use client';

import React from 'react';
import { X } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { DetailedWithdrawal } from '@/types/paymentTypes';
import { openModal } from '@/lib/store/slices/modalSlices/Payment/reviewWithdrawalModalSlice';
import { formatAmount, formatTimestamp, getStatusColor } from '@/utils/formatters';
import { ApprovalTimeline } from '@/components/Payment/shared/ApprovalTimeline';

interface WithdrawalDetailRowProps {
    withdrawal: DetailedWithdrawal;
    onClose: () => void;
}

interface InfoFieldProps {
    label: string;
    value: React.ReactNode;
}

function InfoField({ label, value }: InfoFieldProps) {
    return (
        <div className="flex flex-col gap-1">
            <span className="text-xs text-gray-500">{label}</span>
            <span className="text-sm text-gray-900">{value || '-'}</span>
        </div>
    );
}

interface InfoSectionProps {
    title: string;
    children: React.ReactNode;
}

function InfoSection({ title, children }: InfoSectionProps) {
    return (
        <div className="space-y-3">
            <h4 className="border-b border-gray-100 pb-2 text-sm font-medium text-gray-700">
                {title}
            </h4>
            <div className="space-y-3">{children}</div>
        </div>
    );
}

export default function WithdrawalDetailRow({ withdrawal, onClose }: WithdrawalDetailRowProps) {
    const dispatch = useDispatch();

    const handleReview = () => {
        dispatch(
            openModal({
                withdrawalId: withdrawal.withdrawal_id,
                currentStatus: withdrawal.status,
                currentRemark: withdrawal.remark || '',
            }),
        );
    };

    const canReview = withdrawal.status === 'pending' || withdrawal.status === 'checking';

    return (
        <div className="p-6">
            <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <h3 className="text-lg font-semibold text-gray-900">Withdrawal Details</h3>
                    <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${getStatusColor(withdrawal.status)}`}
                    >
                        {withdrawal.status.charAt(0).toUpperCase() + withdrawal.status.slice(1)}
                    </span>
                    {withdrawal.checking && (
                        <span className="rounded-full bg-yellow-100 px-3 py-1 text-xs font-medium text-yellow-800">
                            Under Review
                        </span>
                    )}
                </div>
                <div className="flex items-center gap-2">
                    {canReview && (
                        <button
                            onClick={handleReview}
                            className="rounded-md bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
                        >
                            Review
                        </button>
                    )}
                    <button
                        onClick={onClose}
                        className="rounded-full p-1 hover:bg-gray-100"
                        aria-label="Close details"
                    >
                        <X className="h-5 w-5 text-gray-500" />
                    </button>
                </div>
            </div>

            <div className="flex gap-6">
                {/* Profile Information */}
                <div className="w-64 flex-shrink-0">
                    <InfoSection title="Profile Information">
                        <InfoField label="User ID" value={withdrawal.user.user_id} />
                        <InfoField label="Username" value={withdrawal.user.username} />
                        <InfoField label="Email" value={withdrawal.user.email} />
                        <InfoField label="Phone" value={withdrawal.user.phone_number} />
                        <InfoField
                            label="Tags"
                            value={withdrawal.user.tags?.join(', ') || 'None'}
                        />
                        <InfoField label="KYC Status" value={withdrawal.user.kyc_status} />
                        <InfoField
                            label="Risk Score"
                            value={
                                <span
                                    className={
                                        withdrawal.user.risk_score > 50
                                            ? 'font-medium text-red-600'
                                            : withdrawal.user.risk_score > 25
                                              ? 'text-yellow-600'
                                              : 'text-green-600'
                                    }
                                >
                                    {withdrawal.user.risk_score}
                                </span>
                            }
                        />
                    </InfoSection>
                </div>

                {/* Profile Stats */}
                <div className="w-48 flex-shrink-0">
                    <InfoSection title="Profile Stats">
                        <InfoField
                            label="Registered"
                            value={formatTimestamp(withdrawal.user.registered_at)}
                        />
                        <InfoField
                            label="Total Deposits"
                            value={formatAmount(
                                withdrawal.user.total_deposits,
                                withdrawal.currency,
                            )}
                        />
                        <InfoField
                            label="Total Withdrawals"
                            value={formatAmount(
                                withdrawal.user.total_withdrawals,
                                withdrawal.currency,
                            )}
                        />
                    </InfoSection>
                </div>

                {/* Payment Info */}
                <div className="w-56 flex-shrink-0">
                    <InfoSection title="Payment Info">
                        <InfoField
                            label="Amount"
                            value={
                                <span className="text-lg font-semibold text-gray-900">
                                    {formatAmount(withdrawal.amount, withdrawal.currency)}
                                </span>
                            }
                        />
                        <InfoField label="Type" value={withdrawal.withdrawal_type} />
                        <InfoField label="Reference" value={withdrawal.reference_number} />
                        {withdrawal.external_reference && (
                            <InfoField label="External Ref" value={withdrawal.external_reference} />
                        )}
                        {withdrawal.remark && (
                            <InfoField label="Remark" value={withdrawal.remark} />
                        )}
                    </InfoSection>
                </div>

                {/* Bank Account Info */}
                {withdrawal.user_bank_account && (
                    <div className="w-56 flex-shrink-0">
                        <InfoSection title="Bank Account">
                            <InfoField
                                label="Bank Name"
                                value={withdrawal.user_bank_account.bank_name}
                            />
                            <InfoField
                                label="Account Name"
                                value={withdrawal.user_bank_account.account_name}
                            />
                            <InfoField
                                label="Account Number"
                                value={withdrawal.user_bank_account.account_number}
                            />
                        </InfoSection>
                    </div>
                )}

                {/* Gateway Info */}
                {withdrawal.gateway && (
                    <div className="w-48 flex-shrink-0">
                        <InfoSection title="Gateway">
                            <InfoField
                                label="Gateway Name"
                                value={withdrawal.gateway.gateway_name}
                            />
                            <InfoField label="Provider" value={withdrawal.gateway.provider} />
                            {withdrawal.gateway.processing_time && (
                                <InfoField
                                    label="Processing Time"
                                    value={withdrawal.gateway.processing_time}
                                />
                            )}
                        </InfoSection>
                    </div>
                )}

                {/* Security Info */}
                <div className="w-56 flex-shrink-0">
                    <InfoSection title="Security Info">
                        <InfoField label="IP Address" value={withdrawal.ip_address} />
                        {withdrawal.ip_location && (
                            <>
                                <InfoField
                                    label="Location"
                                    value={`${withdrawal.ip_location.city}, ${withdrawal.ip_location.country}`}
                                />
                                <InfoField
                                    label="VPN Detected"
                                    value={
                                        <span
                                            className={
                                                withdrawal.ip_location.is_vpn
                                                    ? 'font-medium text-red-600'
                                                    : 'text-green-600'
                                            }
                                        >
                                            {withdrawal.ip_location.is_vpn ? 'Yes' : 'No'}
                                        </span>
                                    }
                                />
                            </>
                        )}
                        <InfoField label="Device ID" value={withdrawal.device_info?.device_id} />
                        <InfoField
                            label="Device Name"
                            value={withdrawal.device_info?.device_name}
                        />
                    </InfoSection>
                </div>

                {/* Affiliate Info */}
                {withdrawal.affiliate && (
                    <div className="w-48 flex-shrink-0">
                        <InfoSection title="Affiliate">
                            <InfoField label="Code" value={withdrawal.affiliate.code} />
                            <InfoField label="Username" value={withdrawal.affiliate.username} />
                        </InfoSection>
                    </div>
                )}

                {/* Approval History */}
                <div className="w-64 flex-shrink-0">
                    <InfoSection title="Approval History">
                        <ApprovalTimeline
                            approvalHistory={withdrawal.approval_history.map((h) => ({
                                action: h.action,
                                status: h.status,
                                performed_by: h.performed_by,
                                performed_at: h.performed_at,
                                remark: h.remark || '',
                                device_info: h.device_info
                                    ? {
                                          device_id: h.device_info.device_id || '',
                                          ip_address: h.device_info.ip_address || '',
                                      }
                                    : undefined,
                            }))}
                        />
                    </InfoSection>
                </div>
            </div>

            {/* Promotion History */}
            {withdrawal.promotion_history && withdrawal.promotion_history.length > 0 && (
                <div className="mt-6 border-t border-gray-200 pt-4">
                    <h4 className="mb-3 text-sm font-medium text-gray-700">Promotion History</h4>
                    <div className="overflow-x-auto">
                        <table className="min-w-full text-sm">
                            <thead>
                                <tr className="border-b border-gray-200 text-left text-xs text-gray-500">
                                    <th className="pr-4 pb-2">Promotion</th>
                                    <th className="pr-4 pb-2">Claim Date</th>
                                    <th className="pr-4 pb-2">Bonus</th>
                                    <th className="pr-4 pb-2">Turnover Progress</th>
                                    <th className="pr-4 pb-2">Status</th>
                                    <th className="pb-2">Expiry</th>
                                </tr>
                            </thead>
                            <tbody>
                                {withdrawal.promotion_history.map((promo) => (
                                    <tr
                                        key={promo.promotion_id}
                                        className="border-b border-gray-100"
                                    >
                                        <td className="py-2 pr-4">{promo.promotion_name}</td>
                                        <td className="py-2 pr-4">
                                            {formatTimestamp(promo.claim_date)}
                                        </td>
                                        <td className="py-2 pr-4">
                                            {formatAmount(promo.bonus_amount, withdrawal.currency)}
                                        </td>
                                        <td className="py-2 pr-4">
                                            <div className="flex items-center gap-2">
                                                <div className="h-2 w-24 rounded-full bg-gray-200">
                                                    <div
                                                        className="h-2 rounded-full bg-blue-600"
                                                        style={{
                                                            width: `${Math.min(100, (promo.turnover_completed / promo.turnover_required) * 100)}%`,
                                                        }}
                                                    />
                                                </div>
                                                <span className="text-xs text-gray-500">
                                                    {formatAmount(
                                                        promo.turnover_completed,
                                                        withdrawal.currency,
                                                    )}{' '}
                                                    /{' '}
                                                    {formatAmount(
                                                        promo.turnover_required,
                                                        withdrawal.currency,
                                                    )}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="py-2 pr-4">
                                            <span
                                                className={`rounded px-2 py-0.5 text-xs ${
                                                    promo.status === 'completed'
                                                        ? 'bg-green-100 text-green-700'
                                                        : promo.status === 'active'
                                                          ? 'bg-blue-100 text-blue-700'
                                                          : promo.status === 'expired'
                                                            ? 'bg-gray-100 text-gray-700'
                                                            : 'bg-red-100 text-red-700'
                                                }`}
                                            >
                                                {promo.status}
                                            </span>
                                        </td>
                                        <td className="py-2">
                                            {formatTimestamp(promo.expiry_date)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Timestamps */}
            <div className="mt-4 flex gap-6 border-t border-gray-200 pt-4 text-xs text-gray-500">
                <span>Created: {formatTimestamp(withdrawal.created_at)}</span>
                <span>Updated: {formatTimestamp(withdrawal.updated_at)}</span>
                {withdrawal.approved_at && (
                    <span>
                        Approved: {formatTimestamp(withdrawal.approved_at)} by{' '}
                        {withdrawal.approved_by}
                    </span>
                )}
                {withdrawal.rejected_at && (
                    <span>
                        Rejected: {formatTimestamp(withdrawal.rejected_at)} by{' '}
                        {withdrawal.rejected_by}
                        {withdrawal.rejection_reason && ` - ${withdrawal.rejection_reason}`}
                    </span>
                )}
                {withdrawal.completed_at && (
                    <span>Completed: {formatTimestamp(withdrawal.completed_at)}</span>
                )}
            </div>
        </div>
    );
}
