import React from 'react';
import { DetailedDeposit } from '@/types/paymentTypes';
import {
    DetailRowHeader,
    InfoItem,
    UserBankInfo,
    SecurityInfo,
    RiskScoreBadge,
    ApprovedByInfo,
} from '@/components/Payment/shared/DetailRowComponents';

interface DepositReportDetailRowProps {
    deposit: DetailedDeposit;
    onClose: () => void;
}

export default function DepositReportDetailRow({ deposit, onClose }: DepositReportDetailRowProps) {
    return (
        <div className="rounded-lg border border-t-2 border-gray-200 border-t-white bg-white">
            <DetailRowHeader
                withdrawalId={deposit.deposit_id}
                username={deposit.user.username}
                userTags={deposit.user.tags}
                amount={deposit.amount}
                currency={deposit.currency}
                status={deposit.status}
                createdAt={deposit.created_at}
                onClose={onClose}
            />

            <div className="p-5 pb-8">
                <div className="grid grid-cols-6 gap-6">
                    <InfoItem
                        label="User Bank Info"
                        value={
                            deposit.bank_account ? (
                                <UserBankInfo
                                    bankName={deposit.bank_account.bank_name}
                                    accountName={deposit.bank_account.account_name}
                                    accountNumber={deposit.bank_account.account_number}
                                />
                            ) : (
                                'N/A'
                            )
                        }
                    />

                    <InfoItem label="Reference Number" value={deposit.reference_number} />

                    <InfoItem
                        label="Remark"
                        value={deposit.remark || deposit.approval_history?.[0]?.remark || 'N/A'}
                    />

                    <InfoItem label="Affiliate Code" value={deposit.affiliate?.code || 'N/A'} />

                    <InfoItem
                        label="Approved By/At"
                        value={
                            <ApprovedByInfo
                                approvedBy={deposit.approved_by}
                                approvedAt={deposit.approved_at}
                            />
                        }
                    />

                    <InfoItem
                        label="Risk Score"
                        value={<RiskScoreBadge score={deposit.user.risk_score || 0} />}
                    />

                    <InfoItem label="Gateway Name" value={deposit.gateway?.gateway_name || 'N/A'} />

                    <InfoItem
                        label="Security Info"
                        value={
                            <SecurityInfo
                                ipAddress={deposit.ip_address}
                                deviceName={deposit.device_info.device_name}
                                deviceId={deposit.device_info.device_id}
                                browserFingerprint={deposit.device_info.browser_fingerprint}
                            />
                        }
                    />
                </div>
            </div>
        </div>
    );
}
