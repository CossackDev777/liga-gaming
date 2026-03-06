import React, { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';

import {
    BonusClaim,
    BonusClaimApi,
    GetBonusClaimsResponse,
    BonusManagementFilterState,
    BonusStatusType,
    BonusTypeKey,
} from '@/types/bonusManagementTypes';
import { RootState } from '@/lib/store';
import { INITIAL_LIMIT, INITIAL_PAGE } from '@/utils/constants';
import { getBonusClaims } from '@/data/api/PromotionAndReward/bonusManagementApi';
import BonusClaimTable from '@/components/Tables/PromotionAndReward/BonusClaimTable';

const claimApiAdapter = (claim: BonusClaimApi): BonusClaim => {
    const {
        claim_id: claimId,
        bonus_id: bonusId,
        tenant_id: tenantId,
        user_id: userId,
        username,
        bonus_name: bonusName,
        bonus_type: bonusType,
        claimed_amount: claimedAmount,
        currency,
        claim_date: claimDate,
        expiry_date: expiryDate,
        status,
        created_at: createdAt,
    } = claim;

    return {
        claimId,
        bonusId,
        tenantId,
        userId,
        username,
        bonusName,
        bonusType,
        claimedAmount,
        currency,
        claimDate,
        expiryDate,
        status,
        createdAt,
    };
};

interface BonusClaimViewProps {
    filters: BonusManagementFilterState;
}

const BonusClaimView: React.FC<BonusClaimViewProps> = ({ filters }) => {
    const { tenantId } = useSelector((state: RootState) => state.tenantConfiguration);

    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [claims, setClaims] = useState<BonusClaim[]>([]);
    const [pageSize, setPageSize] = useState<number>(INITIAL_LIMIT);
    const [currentPage, setCurrentPage] = useState<number>(INITIAL_PAGE);
    const [totalCount, setTotalCount] = useState<number | undefined>();

    const loadClaims = useCallback(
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

            const handledStatuses: BonusStatusType[] = (
                Object.keys(filters.statuses) as BonusStatusType[]
            ).filter((status: BonusStatusType) => filters.statuses[status]);

            const handledBonusTypes: BonusTypeKey[] = (
                Object.keys(filters.bonusTypes) as BonusTypeKey[]
            ).filter((bonusType: BonusTypeKey) => filters.bonusTypes[bonusType]);

            try {
                const res: GetBonusClaimsResponse = await getBonusClaims({
                    tenant_id: tenantId,
                    page: currentPage,
                    page_size: pageSize,
                    statuses: handledStatuses,
                    bonus_types: handledBonusTypes,
                    search: filters.searchTerm,
                    username: filters.username,
                    start_date: filters.startDate ?? undefined,
                    end_date: filters.endDate ?? undefined,
                });

                setTotalCount(res.total_count);
                setClaims(res.items.map(claimApiAdapter));
            } catch (e) {
                console.log(e);
            }
            setIsLoading(false);
        },
        [tenantId],
    );

    useEffect(() => {
        loadClaims({ currentPage, pageSize, filters });
    }, [loadClaims, currentPage, pageSize, filters]);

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

    return (
        <div className="mt-4">
            <BonusClaimTable
                claims={claims}
                isLoading={isLoading}
                onPageChange={handlePageChange}
                currentPage={currentPage}
                totalCount={totalCount}
                rowsPerPage={pageSize}
            />
        </div>
    );
};

export default BonusClaimView;
