'use client';

import React, { useState } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Paginator } from 'primereact/paginator';

import {
    PendingApprovalBonus,
    BONUS_TYPE_LABELS,
    BONUS_STATUS_LABELS,
    ReviewStatusOption,
} from '@/types/bonusManagementTypes';
import { formatAmount, formatTimestamp, getStatusColor } from '@/utils/formatters';
import ReviewBonusModal from '@/components/Tables/PromotionAndReward/ReviewBonusModal';

export interface PendingApprovalBonusTableProps {
    bonuses: PendingApprovalBonus[];
    isLoading: boolean;
    currentPage: number;
    totalCount: number | undefined;
    rowsPerPage: number;
    onPageChange: (page: number, rowsPerPage: number) => void;
    onReviewSave: (bonusId: string, newStatus: ReviewStatusOption, remarks: string) => void;
}

export default function PendingApprovalBonusTable({
    bonuses,
    isLoading,
    currentPage,
    totalCount,
    rowsPerPage,
    onPageChange,
    onReviewSave,
}: PendingApprovalBonusTableProps) {
    const first = (currentPage - 1) * rowsPerPage;
    const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
    const [selectedBonus, setSelectedBonus] = useState<PendingApprovalBonus | null>(null);

    const handleReviewClick = (bonus: PendingApprovalBonus) => {
        setSelectedBonus(bonus);
        setIsReviewModalOpen(true);
    };

    const handleReviewSave = (bonusId: string, newStatus: ReviewStatusOption, remarks: string) => {
        onReviewSave(bonusId, newStatus, remarks);
        setIsReviewModalOpen(false);
        setSelectedBonus(null);
    };

    const renderBonusDetails = (row: PendingApprovalBonus) => {
        return (
            <div className="flex flex-col gap-1">
                <span className="text-sm font-medium text-gray-900">
                    {row.bonusId.slice(0, 16)}...
                </span>
                <span className="text-xs text-gray-500">
                    {BONUS_TYPE_LABELS[row.bonusType] || row.bonusType}
                </span>
            </div>
        );
    };

    const renderUserInfo = (row: PendingApprovalBonus) => {
        return (
            <div className="flex flex-col gap-1">
                <span className="text-sm font-medium text-gray-900">{row.userEmail}</span>
                <span className="text-xs text-gray-500">{row.userId.slice(0, 12)}...</span>
                <span className="text-xs text-gray-500">{row.userPhone}</span>
            </div>
        );
    };

    const renderUserTags = (row: PendingApprovalBonus) => {
        if (!row.userTags || row.userTags.length === 0) {
            return <span className="text-sm text-gray-400">-</span>;
        }
        return (
            <div className="flex flex-wrap gap-1">
                {row.userTags.map((tag, index) => (
                    <span
                        key={index}
                        className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-800"
                    >
                        {tag}
                    </span>
                ))}
            </div>
        );
    };

    const renderPromotionType = (row: PendingApprovalBonus) => {
        if (!row.hasPromotion || !row.promotionType) {
            return <span className="text-sm text-gray-400">-</span>;
        }
        return (
            <div className="flex flex-col gap-1">
                <span className="text-sm font-medium text-gray-900">{row.promotionType}</span>
                {row.promotionName && (
                    <span className="text-xs text-gray-500">{row.promotionName}</span>
                )}
            </div>
        );
    };

    const renderBonusType = (row: PendingApprovalBonus) => {
        return (
            <span className="text-sm text-gray-900">
                {BONUS_TYPE_LABELS[row.bonusType] || row.bonusType}
            </span>
        );
    };

    const renderBonusAmount = (row: PendingApprovalBonus) => {
        return (
            <span className="text-sm font-medium text-gray-900">
                {formatAmount(row.bonusAmount, row.currency)}
            </span>
        );
    };

    const renderStatus = (row: PendingApprovalBonus) => {
        return (
            <span
                className={`inline-flex items-center justify-center rounded-[5px] px-[13px] py-[5px] text-xs font-medium ${getStatusColor(
                    row.status,
                )}`}
            >
                {BONUS_STATUS_LABELS[row.status] || row.status}
            </span>
        );
    };

    const renderLastUpdatedBy = (row: PendingApprovalBonus) => {
        return <span className="text-sm text-gray-900">{row.lastUpdatedBy || '-'}</span>;
    };

    const renderLastUpdatedTime = (row: PendingApprovalBonus) => {
        return (
            <span className="text-sm text-gray-900">
                {row.lastUpdatedTime ? formatTimestamp(row.lastUpdatedTime) : '-'}
            </span>
        );
    };

    const renderAction = (row: PendingApprovalBonus) => {
        const canReview = row.status === 'PENDING' || row.status === 'CHECKING';

        if (!canReview) {
            return null;
        }

        return (
            <button
                type="button"
                onClick={() => handleReviewClick(row)}
                className="rounded-md border border-[#2463EB] bg-white px-4 py-1.5 text-sm text-[#2463EB] hover:bg-blue-50"
            >
                Review
            </button>
        );
    };

    if (isLoading) {
        return (
            <div className="p-8 text-center">
                <div className="mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
                <p className="mt-2 text-gray-600">Loading pending bonuses...</p>
            </div>
        );
    }

    if (bonuses.length === 0) {
        return (
            <div className="p-8 text-center text-gray-500">
                <p>No pending bonuses found.</p>
            </div>
        );
    }

    return (
        <>
            <div className="space-y-4">
                <div className="rounded-[15px] bg-white text-left">
                    <DataTable
                        value={bonuses}
                        dataKey="bonusId"
                        tableStyle={{ minWidth: '100rem' }}
                        rowClassName={() => 'h-14 border-b'}
                        className="custom-td-padding custom-pagination overflow-hidden rounded-[15px]"
                        footer={
                            <div className="float-right w-[100%] rounded-b-[15px] border border-t-0 border-gray-200">
                                <Paginator
                                    className="float-right mr-3"
                                    first={first}
                                    rows={rowsPerPage}
                                    totalRecords={totalCount || 0}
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
                            header="Bonus Details"
                            headerClassName="py-[15px]"
                            bodyClassName="py-[15px]"
                            body={renderBonusDetails}
                        />

                        <Column
                            header="User Info"
                            headerClassName="py-[15px]"
                            bodyClassName="py-[15px]"
                            body={renderUserInfo}
                        />

                        <Column
                            header="User Tags"
                            headerClassName="py-[15px]"
                            bodyClassName="py-[15px]"
                            body={renderUserTags}
                        />

                        <Column
                            header="Promotion Type"
                            headerClassName="py-[15px]"
                            bodyClassName="py-[15px]"
                            body={renderPromotionType}
                        />

                        <Column
                            header="Bonus Type"
                            headerClassName="py-[15px]"
                            bodyClassName="py-[15px]"
                            body={renderBonusType}
                        />

                        <Column
                            header="Bonus Amount"
                            headerClassName="py-[15px]"
                            bodyClassName="py-[15px]"
                            body={renderBonusAmount}
                        />

                        <Column
                            header="Status"
                            headerClassName="py-[15px]"
                            bodyClassName="py-[15px]"
                            body={renderStatus}
                        />

                        <Column
                            header="Last Updated By"
                            headerClassName="py-[15px]"
                            bodyClassName="py-[15px]"
                            body={renderLastUpdatedBy}
                        />

                        <Column
                            header="Last Updated Time"
                            headerClassName="py-[15px]"
                            bodyClassName="py-[15px]"
                            body={renderLastUpdatedTime}
                        />

                        <Column
                            header="Action"
                            headerClassName="py-[15px]"
                            bodyClassName="py-[15px]"
                            body={renderAction}
                        />
                    </DataTable>
                </div>
            </div>

            <ReviewBonusModal
                isOpen={isReviewModalOpen}
                bonus={selectedBonus}
                onClose={() => {
                    setIsReviewModalOpen(false);
                    setSelectedBonus(null);
                }}
                onSave={handleReviewSave}
            />
        </>
    );
}
