import React, { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';

import {
    PendingApprovalBonus,
    PendingApprovalBonusApi,
    GetPendingApprovalBonusesResponse,
    BonusManagementFilterState,
    BonusStatusType,
    BonusTypeKey,
    ReviewStatusOption,
} from '@/types/bonusManagementTypes';
import { RootState } from '@/lib/store';
import { INITIAL_LIMIT, INITIAL_PAGE } from '@/utils/constants';
import {
    getPendingApprovalBonuses,
    updateBonusStatus,
} from '@/data/api/PromotionAndReward/bonusManagementApi';
import PendingApprovalBonusTable from '@/components/Tables/PromotionAndReward/PendingApprovalBonusTable';
import { APPROVAL_STATUSES } from '@/components/PromotionAndReward/bonusManagement/constants';

const { REJECTED } = APPROVAL_STATUSES;

const bonusApiAdapter = (bonus: PendingApprovalBonusApi): PendingApprovalBonus => {
    return {
        bonusId: bonus.bonus_id,
        userId: bonus.user_id,
        username: bonus.username,
        userEmail: bonus.user_email,
        userPhone: bonus.user_phone,
        userTags: bonus.user_tags,
        bonusType: bonus.bonus_type,
        status: bonus.status,
        bonusAmount: bonus.bonus_amount,
        currency: bonus.currency,
        turnoverRequirement: bonus.turnover_requirement,
        turnoverCompleted: bonus.turnover_completed,
        turnoverProgress: bonus.turnover_progress,
        hasPromotion: bonus.has_promotion,
        promotionName: bonus.promotion_name,
        promotionType: bonus.promotion_type,
        createdAt: bonus.created_at,
        lastUpdatedBy: bonus.last_updated_by,
        lastUpdatedTime: bonus.last_updated_time,
    };
};

interface PendingApprovalViewProps {
    filters: BonusManagementFilterState;
}

const PendingApprovalView: React.FC<PendingApprovalViewProps> = ({ filters }) => {
    const { tenantId } = useSelector((state: RootState) => state.tenantConfiguration);

    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [bonuses, setBonuses] = useState<PendingApprovalBonus[]>([]);
    const [pageSize, setPageSize] = useState<number>(INITIAL_LIMIT);
    const [currentPage, setCurrentPage] = useState<number>(INITIAL_PAGE);
    const [totalCount, setTotalCount] = useState<number | undefined>();

    const loadBonuses = useCallback(
        async ({
            currentPage,
            pageSize,
            filters,
        }: {
            currentPage: number;
            pageSize: number;
            filters: BonusManagementFilterState;
        }) => {
            if (!tenantId) return;

            setIsLoading(true);

            const selectedStatuses = (Object.keys(filters.statuses) as BonusStatusType[]).filter(
                (status: BonusStatusType) => filters.statuses[status],
            );

            const selectedBonusTypes = (Object.keys(filters.bonusTypes) as BonusTypeKey[]).filter(
                (bonusType: BonusTypeKey) => filters.bonusTypes[bonusType],
            );

            const selectedPromotionTypes = (
                Object.keys(filters.promotionTypes) as Array<keyof typeof filters.promotionTypes>
            ).filter((promotionType) => filters.promotionTypes[promotionType]);

            const selectedCurrencies = (
                Object.keys(filters.currencies) as Array<keyof typeof filters.currencies>
            ).filter((currency) => filters.currencies[currency]);

            try {
                const res: GetPendingApprovalBonusesResponse = await getPendingApprovalBonuses({
                    page: currentPage,
                    page_size: pageSize,
                    status: selectedStatuses.length === 1 ? selectedStatuses[0] : undefined,
                    bonus_type: selectedBonusTypes.length === 1 ? selectedBonusTypes[0] : undefined,
                    promotion_type:
                        selectedPromotionTypes.length === 1 ? selectedPromotionTypes[0] : undefined,
                    currency: selectedCurrencies.length === 1 ? selectedCurrencies[0] : undefined,
                    username: filters.username || undefined,
                    date_from: filters.startDate ?? undefined,
                    date_to: filters.endDate ?? undefined,
                    sort_by: filters.usernameSort ? 'username' : undefined,
                    sort_order: filters.usernameSort ?? undefined,
                });

                console.log('res', res);

                setTotalCount(res.total_count);
                setBonuses(res.bonuses.map(bonusApiAdapter));
            } catch (e) {
                console.log(e);
            }
            setIsLoading(false);
        },
        [tenantId],
    );

    useEffect(() => {
        loadBonuses({ currentPage, pageSize, filters });
    }, [loadBonuses, currentPage, pageSize, filters]);

    const handlePageChange = useCallback(
        (newPage: number, newPageSize: number) => {
            if (newPageSize !== pageSize) {
                setPageSize(newPageSize);
                setCurrentPage(1);
            } else {
                setCurrentPage(newPage);
            }
        },
        [pageSize],
    );

    const handleReviewSave = async (
        bonusId: string,
        newStatus: ReviewStatusOption,
        remarks: string,
    ) => {
        try {
            const action = APPROVAL_STATUSES[newStatus];
            console.log('remarks', remarks);
            await updateBonusStatus({
                bonus_id: bonusId,
                action,
                ...(action === REJECTED && { reason: remarks || undefined }),
                ...(action !== REJECTED && { approval_notes: remarks || undefined }),
            });
            loadBonuses({ currentPage, pageSize, filters });
        } catch (error) {
            console.error('Failed to update bonus status:', error);
        }
    };

    return (
        <div className="mt-4">
            <PendingApprovalBonusTable
                bonuses={bonuses}
                isLoading={isLoading}
                onPageChange={handlePageChange}
                currentPage={currentPage}
                totalCount={totalCount}
                rowsPerPage={pageSize}
                onReviewSave={handleReviewSave}
            />
        </div>
    );
};

export default PendingApprovalView;
