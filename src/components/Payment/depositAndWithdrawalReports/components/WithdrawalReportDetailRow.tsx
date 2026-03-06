import React from 'react';
import { DetailedWithdrawal } from '@/types/paymentTypes';
import {
    DetailRowHeader,
    InfoItem,
    UserBankInfo,
    SecurityInfo,
    RiskScoreBadge,
    ApprovedByInfo,
} from '@/components/Payment/shared/DetailRowComponents';

interface WithdrawalReportDetailRowProps {
    withdrawal: DetailedWithdrawal;
    onClose: () => void;
    onVerifyToggle: (withdrawalId: string, currentValue: boolean) => void;
}

export default function WithdrawalReportDetailRow({
    withdrawal,
    onClose,
    onVerifyToggle,
}: WithdrawalReportDetailRowProps) {
    return (
        <div className="rounded-lg border border-t-2 border-gray-200 border-t-white bg-white">
            <DetailRowHeader
                withdrawalId={withdrawal.withdrawal_id}
                username={withdrawal.user.username}
                userTags={withdrawal.user.tags}
                amount={withdrawal.amount}
                currency={withdrawal.currency}
                status={withdrawal.status}
                createdAt={withdrawal.created_at}
                onClose={onClose}
            />

            <div className="p-5 pb-8">
                <div className="grid grid-cols-6 gap-6">
                    <InfoItem
                        label="User Bank Info"
                        value={
                            withdrawal.user_bank_account ? (
                                <UserBankInfo
                                    bankName={withdrawal.user_bank_account.bank_name}
                                    accountName={withdrawal.user_bank_account.account_name}
                                    accountNumber={withdrawal.user_bank_account.account_number}
                                />
                            ) : (
                                'N/A'
                            )
                        }
                    />

                    <InfoItem label="Reference Number" value={withdrawal.reference_number} />

                    <InfoItem
                        label="Remark"
                        value={
                            withdrawal.remark || withdrawal.approval_history?.[0]?.remark || 'N/A'
                        }
                    />

                    <InfoItem label="Affiliate Code" value={withdrawal.affiliate?.code || 'N/A'} />

                    <InfoItem
                        label="Approved By/At"
                        value={
                            <ApprovedByInfo
                                approvedBy={withdrawal.approved_by}
                                approvedAt={withdrawal.approved_at}
                            />
                        }
                    />

                    <InfoItem
                        label="Risk Score"
                        value={<RiskScoreBadge score={withdrawal.user.risk_score || 0} />}
                    />

                    <InfoItem
                        label="Verify Required"
                        value={
                            <div className="flex items-center">
                                <label className="relative inline-flex cursor-pointer items-center">
                                    <input
                                        type="checkbox"
                                        checked={withdrawal.checking || false}
                                        onChange={() =>
                                            onVerifyToggle(
                                                withdrawal.withdrawal_id,
                                                withdrawal.checking || false,
                                            )
                                        }
                                        className="peer sr-only"
                                        aria-label="Toggle verify required"
                                    />
                                    <div className="peer relative h-6 w-11 rounded-full bg-gray-200 peer-checked:bg-blue-600 peer-focus:outline-none after:absolute after:start-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:after:translate-x-full peer-checked:after:border-white rtl:peer-checked:after:-translate-x-full"></div>
                                </label>
                            </div>
                        }
                    />

                    <InfoItem
                        label="Security Info"
                        value={
                            <SecurityInfo
                                ipAddress={withdrawal.ip_address}
                                deviceName={withdrawal.device_info.device_name}
                                deviceId={withdrawal.device_info.device_id}
                                browserFingerprint={withdrawal.device_info.browser_fingerprint}
                            />
                        }
                    />
                </div>
            </div>
        </div>
    );
}
