import React, { useState } from 'react';
import { Filter } from 'lucide-react';

import { BonusManagementFilterState } from '@/types/bonusManagementTypes';
import { useDebounce } from '@/hooks/useDebounce';
import { Button } from '@/components/ui/button';
import Searchbar from '@/components/Search/Search';
import {
    BonusTabs,
    BonusHeader,
    BonusTabKey,
    BonusTab,
} from '@/components/PromotionAndReward/bonusManagement/components/BonusSubComponents';
import PendingApprovalView from '@/components/PromotionAndReward/bonusManagement/components/PendingApprovalView';
import BonusClaimView from '@/components/PromotionAndReward/bonusManagement/components/BonusClaimView';
import CreateBonusModal from '@/components/PromotionAndReward/bonusManagement/components/CreateBonusModal';
import BonusManagementFilterPanel from '@/components/PromotionAndReward/bonusManagement/components/BonusManagementFilterPanel';

const BONUS_TABS: BonusTab[] = [
    { key: 'pendingApproval', label: 'Pending Approval Bonus' },
    { key: 'bonusClaim', label: 'Bonus Claim' },
];

const defaultBonusManagementFilterState: BonusManagementFilterState = {
    searchTerm: '',
    username: '',
    usernameSort: null,
    statuses: {
        PENDING: false,
        CHECKING: false,
        ACTIVE: false,
        COMPLETED: false,
        CANCELLED: false,
        EXPIRED: false,
        REJECTED: false,
    },
    bonusTypes: {
        NO_DEPOSIT: false,
        FREE_SPINS: false,
        MANUAL: false,
    },
    promotionTypes: {
        DEPOSIT_BONUS: false,
        FREE_SPINS: false,
        CASHBACK: false,
        REWARD_POINT: false,
    },
    currencies: {
        MYR: false,
        THB: false,
        USD: false,
        SGD: false,
    },
    startDate: null,
    endDate: null,
};

const BonusManagement: React.FC = () => {
    const [activeTab, setActiveTab] = useState<BonusTabKey>('pendingApproval');
    const [searchTerm, setSearchTerm] = useState<string>('');
    const [isFilterOpen, setIsFilterOpen] = useState<boolean>(false);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState<boolean>(false);
    const [filters, setFilters] = useState<BonusManagementFilterState>(
        defaultBonusManagementFilterState,
    );

    const debouncedSearchValue = useDebounce(
        (e: string) => setFilters((prev) => ({ ...prev, searchTerm: e })),
        400,
    );

    const handleSearchTermChange = (e: string) => {
        debouncedSearchValue(e);
        setSearchTerm(e);
    };

    const handleCreateBonusClick = () => {
        setIsCreateModalOpen(true);
    };

    const handleCreateBonusSubmit = (data: unknown) => {
        console.log('Create bonus data:', data);
    };

    return (
        <div className="px-8 py-2">
            <div className="mt-4">
                <BonusHeader
                    title="Bonus Management"
                    onCreateClick={handleCreateBonusClick}
                    showCreateButton={true}
                    createButtonText="Create Bonus"
                />
            </div>

            <div className="mt-4">
                <BonusTabs tabs={BONUS_TABS} activeTab={activeTab} onTabChange={setActiveTab} />
            </div>

            <div className="mt-4">
                <div className="flex items-center justify-between gap-3">
                    <div className="w-full">
                        <Searchbar
                            triggerType="header"
                            color="#ffffff"
                            searchTerm={searchTerm}
                            placeholder="Search bonus"
                            onSearchChange={handleSearchTermChange}
                        />
                    </div>
                    <Button
                        className="flex h-[45px] items-center justify-center gap-[10px] rounded-[10px] border border-[#E0E0E0] bg-[#EEE] px-5 transition-colors hover:bg-gray-200"
                        onClick={() => setIsFilterOpen(true)}
                    >
                        <Filter className="h-4 w-4" />
                        <span className="pl-2">Filter</span>
                    </Button>
                </div>
            </div>

            <div className="relative mt-4">
                <div className="absolute inset-x-0 top-0 overflow-x-auto overflow-y-visible rounded-xl">
                    <div className="w-full">
                        {activeTab === 'pendingApproval' && (
                            <PendingApprovalView filters={filters} />
                        )}
                        {activeTab === 'bonusClaim' && <BonusClaimView filters={filters} />}
                    </div>
                </div>
            </div>

            <CreateBonusModal
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                onSubmit={handleCreateBonusSubmit}
            />

            <BonusManagementFilterPanel
                isOpen={isFilterOpen}
                setIsOpen={setIsFilterOpen}
                onFiltersChange={setFilters}
                currentFilters={filters}
                defaultFilters={defaultBonusManagementFilterState}
            />
        </div>
    );
};

export default BonusManagement;
