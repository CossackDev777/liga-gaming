import React from 'react';
import { useDispatch } from 'react-redux';

import { DetailedDeposit } from '@/types/paymentTypes';
import { formatAmount, formatTimestamp, formatTransactionType } from '@/utils/formatters';
import {
    DetailRowHeader,
    InfoSection,
    InfoItem,
    KYCStatusIcon,
    RiskScoreBadge,
    VPNStatusIcon,
} from '@/components/Payment/shared/DetailRowComponents';
import { ApprovalTimeline } from '@/components/Payment/shared/ApprovalTimeline';
import { openModal as openReviewDepositModal } from '@/lib/store/slices/modalSlices/Payment/reviewDepositModalSlice';

interface DepositDetailRowProps {
    deposit: DetailedDeposit;
    tenantId: string | null;
    onClose: () => void;
}

const ProfileInformation: React.FC<{ deposit: DetailedDeposit }> = ({ deposit }) => (
    <>
        <InfoItem label="Username" value={deposit.user.username} />
        <InfoItem label="Email" value={deposit.user.email} />
        <InfoItem label="Phone Number" value={deposit.user.phone_number} />
        <InfoItem label="Tags" value={deposit.user.tags.join(', ')} />
        <InfoItem label="KYC Status" value={<KYCStatusIcon status={deposit.user.kyc_status} />} />
    </>
);

const ProfileStats: React.FC<{ deposit: DetailedDeposit }> = ({ deposit }) => (
    <>
        <InfoItem label="Risk Score" value={<RiskScoreBadge score={deposit.user.risk_score} />} />
        <InfoItem label="Register Time" value={formatTimestamp(deposit.user.registered_at)} />
        <div></div>
        <div></div>
        <div></div>
    </>
);

const PaymentInformation: React.FC<{ deposit: DetailedDeposit }> = ({ deposit }) => (
    <>
        <InfoItem label="Deposit Type" value={formatTransactionType(deposit.deposit_type)} />
        <InfoItem label="Gateway Name" value={deposit.gateway?.gateway_name || 'N/A'} />
        <InfoItem label="Provider" value={deposit.gateway?.provider || 'N/A'} />
        <InfoItem label="Type" value={deposit.gateway?.type || 'N/A'} />
        <div></div>
    </>
);

const PromotionDetails: React.FC<{ deposit: DetailedDeposit }> = ({ deposit }) => {
    const promo = deposit.promotion_details;

    return (
        <>
            <InfoItem label="Promotion Name" value={promo?.promotion_name || 'N/A'} />
            <InfoItem label="Bonus Type" value={promo?.bonus_type || 'N/A'} />
            <InfoItem
                label="Bonus Amount"
                value={promo ? formatAmount(promo.bonus_amount, deposit.currency) : 'N/A'}
            />
            <InfoItem
                label="Turnover Multiplier"
                value={promo ? `${promo.turnover_multiplier}x` : 'N/A'}
            />
            <InfoItem
                label="Turnover Required"
                value={promo ? formatAmount(promo.turnover_required, deposit.currency) : 'N/A'}
            />
        </>
    );
};

const PromotionExpiry: React.FC<{ deposit: DetailedDeposit }> = ({ deposit }) => {
    const promo = deposit.promotion_details;
    const formatExpiryDate = (days: number, createdAt: number) => {
        const expiryTimestamp = createdAt + days * 86400;
        return formatTimestamp(expiryTimestamp);
    };

    return (
        <>
            <InfoItem
                label="Expiry Date"
                value={promo ? formatExpiryDate(promo.expiry_days, deposit.created_at) : 'N/A'}
            />
            <div></div>
            <div></div>
            <div></div>
            <div></div>
        </>
    );
};

const ReceiptInformation: React.FC<{ deposit: DetailedDeposit }> = ({ deposit }) => (
    <>
        <InfoItem label="Reference Number" value={deposit.reference_number} />
        <InfoItem
            label="Receipt Image"
            value={
                deposit.receipt_url ? (
                    <a
                        href={deposit.receipt_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 underline hover:text-blue-800"
                    >
                        View
                    </a>
                ) : (
                    'N/A'
                )
            }
        />
        <InfoItem
            label="Remark"
            value={deposit.remark || deposit.approval_history[0]?.remark || 'N/A'}
        />
        <div></div>
        <div></div>
    </>
);

const SecurityInformation: React.FC<{ deposit: DetailedDeposit }> = ({ deposit }) => (
    <>
        <InfoItem label="Device ID" value={deposit.device_info.device_id} />
        <InfoItem label="Device Name" value={deposit.device_info.device_name} />
        <InfoItem label="Browser Fingerprint" value={deposit.device_info.browser_fingerprint} />
        <InfoItem label="User Agent" value={deposit.device_info.user_agent} />
        <InfoItem label="IP Address" value={deposit.ip_address} />
    </>
);

const LocationInfo: React.FC<{ deposit: DetailedDeposit }> = ({ deposit }) => (
    <>
        <InfoItem label="Country" value={deposit.ip_location.country} />
        <InfoItem label="City" value={deposit.ip_location.city} />
        <InfoItem label="VPN" value={<VPNStatusIcon isVpn={deposit.ip_location.is_vpn} />} />
        <div></div>
        <div></div>
    </>
);

const AffiliateInfo: React.FC<{ deposit: DetailedDeposit }> = ({ deposit }) => (
    <>
        <InfoItem label="Affiliate Username" value={deposit.affiliate?.username || 'N/A'} />
        <InfoItem label="Affiliate Code" value={deposit.affiliate?.code || 'N/A'} />
        <div></div>
        <div></div>
        <div></div>
    </>
);

export default function DepositDetailRow({ deposit, tenantId, onClose }: DepositDetailRowProps) {
    const dispatch = useDispatch();

    const canReview =
        deposit.status.toLowerCase() === 'pending' || deposit.status.toLowerCase() === 'checking';

    const handleReviewClick = () => {
        if (!tenantId) return;

        dispatch(
            openReviewDepositModal({
                tenantId,
                depositId: deposit.deposit_id,
                currentStatus: deposit.status,
                currentRemark: '',
            }),
        );
    };

    return (
        <div className="relative rounded-lg border border-t-2 border-gray-200 border-t-white bg-white">
            <DetailRowHeader
                withdrawalId={deposit.deposit_id}
                username={deposit.user.username}
                userTags={deposit.user.tags}
                amount={deposit.amount}
                currency={deposit.currency}
                status={deposit.status}
                createdAt={deposit.created_at}
                withdrawalType={formatTransactionType(deposit.deposit_type)}
                onClose={onClose}
            />

            <div className="flex flex-wrap content-start items-start gap-8 p-5 pb-8">
                <div className="min-w-0 flex-1 space-y-6">
                    <InfoSection title="Profile Information">
                        <ProfileInformation deposit={deposit} />
                    </InfoSection>

                    <InfoSection title="">
                        <ProfileStats deposit={deposit} />
                    </InfoSection>

                    <InfoSection title="Payment Info">
                        <PaymentInformation deposit={deposit} />
                    </InfoSection>

                    <InfoSection title="Promotion Details">
                        <PromotionDetails deposit={deposit} />
                    </InfoSection>

                    <InfoSection title="">
                        <PromotionExpiry deposit={deposit} />
                    </InfoSection>

                    <InfoSection title="Receipt Info">
                        <ReceiptInformation deposit={deposit} />
                    </InfoSection>

                    <InfoSection title="Security Info">
                        <SecurityInformation deposit={deposit} />
                    </InfoSection>

                    <InfoSection title="">
                        <LocationInfo deposit={deposit} />
                    </InfoSection>

                    <InfoSection title="Affiliate">
                        <AffiliateInfo deposit={deposit} />
                    </InfoSection>
                </div>

                <div className="w-64 flex-shrink-0">
                    <InfoSection title="Approval History">
                        <ApprovalTimeline
                            approvalHistory={deposit.approval_history.map((h) => ({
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

            {canReview && (
                <div className="absolute right-5 bottom-5">
                    <button
                        type="button"
                        onClick={handleReviewClick}
                        className="rounded-md border border-[#2463EB] bg-white px-4 py-1.5 text-sm text-[#2463EB] hover:bg-blue-50"
                    >
                        Review
                    </button>
                </div>
            )}
        </div>
    );
}
