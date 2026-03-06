import React, { FC, useCallback, useEffect, useState } from 'react';
import { Filter, Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/routing';

import {
    Promotion,
    PromotionApi,
    GetPromotionsResponse,
    PromotionAndRewardFilterState,
    PromotionStatusType,
} from '@/types/promotionManagementTypes';
import { Button } from '@/components/ui/button';
import Searchbar from '@/components/Search/Search';
import { useDebounce } from '@/hooks/useDebounce';
import { INITIAL_PAGE } from '@/utils/constants';
import { getPromotions } from '@/data/api/PromotionAndReward/promotionTableApi';
import PromotionAndRewardFilterPanel, {
    defaultPromotionAndRewardFilterState,
} from '@/components/Sheet/promotionAndRewardManagement/promotionAndRewardFilterPanel';
import PromotionManagementTable from '@/components/Tables/PromotionAndReward/PromotionManagementTable';

const promotionsApiAdapter = (promotion: PromotionApi): Promotion => {
    const {
        promotion_id: promotionId,
        position,
        name,
        description,
        categories,
        status,
        start_date: startDate,
        end_date: endDate,
        created_at: createdAt,
        updated_at: updatedAt,
    } = promotion;

    return {
        promotionId,
        position,
        name,
        description,
        categories,
        status,
        startDate,
        endDate,
        createdAt,
        updatedAt,
    };
};

const PromotionsTableView: FC = () => {
    const router = useRouter();
    const t = useTranslations('promotionManagement');

    const [searchTerm, setSearchTerm] = useState<string>('');
    const [isFilterOpen, setIsFilterOpen] = useState<boolean>(false);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [promotions, setPromotions] = useState<Promotion[]>([]);
    const [pageSize, setPageSize] = useState<number>(10);
    const [currentPage, setCurrentPage] = useState<number>(INITIAL_PAGE);
    const [totalCount, setTotalCount] = useState<number | undefined>();
    const [filters, setFilters] = useState<PromotionAndRewardFilterState>(
        defaultPromotionAndRewardFilterState,
    );

    const debouncedSearchValue = useDebounce(
        (e: string) =>
            setFilters((prev: PromotionAndRewardFilterState) => ({ ...prev, searchTerm: e })),
        400,
    );

    const loadPromotions = useCallback(
        async ({
            currentPage,
            pageSize,
            filters,
        }: {
            currentPage: number;
            pageSize: number;
            filters: PromotionAndRewardFilterState;
        }) => {
            setIsLoading(true);

            try {
                const selectedStatuses = Object.entries(filters.statuses)
                    .filter(([_, isSelected]) => isSelected)
                    .map(([status]) => status as PromotionStatusType);
                const selectedPromotionTypes = Object.entries(filters.promotionTypes)
                    .filter(([_, isSelected]) => isSelected)
                    .map(([type]) => type);

                let searchQuery = filters.searchTerm || '';
                if (filters.name && filters.code) {
                    searchQuery = `${filters.name} ${filters.code}`.trim();
                } else if (filters.name) {
                    searchQuery = filters.name;
                } else if (filters.code) {
                    searchQuery = filters.code;
                }

                const res: GetPromotionsResponse = await getPromotions({
                    page: currentPage,
                    page_size: pageSize,
                    status: selectedStatuses.length > 0 ? selectedStatuses.join(',') : undefined,
                    promotion_type:
                        selectedPromotionTypes.length > 0
                            ? selectedPromotionTypes.join(',')
                            : undefined,
                    category: filters.category,
                    search: searchQuery || undefined,
                    start_date_from: filters.start_date_from,
                    start_date_to: filters.start_date_to,
                });

                setTotalCount(res.pagination.total_count);
                setPromotions(res.data.map(promotionsApiAdapter));
            } catch (e) {
                console.log(e);
            }
            setIsLoading(false);
        },
        [],
    );

    useEffect(() => {
        loadPromotions({ currentPage, pageSize, filters });
    }, [currentPage, pageSize, filters, loadPromotions]);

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

    const handleSearchTermChange = (e: string) => {
        debouncedSearchValue(e);
        setSearchTerm(e);
    };

    const handleFilterChange = useCallback((updatedFilters: PromotionAndRewardFilterState) => {
        setFilters(updatedFilters);
    }, []);

    return (
        <div className="px-8 py-2">
            <div className="mt-4">
                <div className="flex items-center justify-between">
                    <h1 className="text-xl font-semibold text-[#222222]">Promotion Management</h1>
                    <Button
                        onClick={() =>
                            router.push('/promotionreward/promotionManagement/createPromotion')
                        }
                        className="flex h-[40px] w-[244px] cursor-pointer gap-1 rounded-[10px] bg-[#2463eb] text-white hover:bg-[#1d4ed8]"
                    >
                        <Plus className="size-5" />
                        {t('createPromotion')}
                    </Button>
                </div>
            </div>
            <div className="mt-4">
                <div className="flex items-center justify-between gap-3">
                    <div className="w-full">
                        <Searchbar
                            triggerType="header"
                            color="#ffffff"
                            searchTerm={searchTerm}
                            onSearchChange={handleSearchTermChange}
                        />
                    </div>
                    <Button
                        className="flex h-[45px] items-center justify-center gap-[10px] rounded-[10px] border border-[#E0E0E0] bg-[#EEE] px-5 transition-colors hover:bg-gray-200"
                        onClick={() => setIsFilterOpen(true)}
                    >
                        <Filter className="h-4 w-4" />
                        <span className="pl-2">{t('filter')}</span>
                    </Button>
                </div>
            </div>
            <div className="relative mt-4">
                <div className="absolute inset-x-0 top-0 overflow-x-auto overflow-y-visible rounded-xl">
                    <div className="w-full">
                        <PromotionManagementTable
                            promotions={promotions}
                            isLoading={isLoading}
                            onPageChange={handlePageChange}
                            currentPage={currentPage}
                            totalCount={totalCount}
                            rowsPerPage={pageSize}
                        />
                        <PromotionAndRewardFilterPanel
                            isOpen={isFilterOpen}
                            setIsOpen={setIsFilterOpen}
                            currentFilters={filters}
                            onFiltersChange={handleFilterChange}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PromotionsTableView;
