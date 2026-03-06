'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { toast } from 'react-toastify';
import { FiFilter } from 'react-icons/fi';
import { useDispatch, useSelector } from 'react-redux';
import Searchbar from '@/components/Search/Search';
import {
    ActiveCategory,
    Game,
    fetchActiveCategories,
    fetchGamesByCategory,
} from '@/data/api/Aggregator/gameConfigurationApi';
import IndividualGamesTable from '@/components/Tables/Aggregator/IndividualGamesTable';
import EditGameConfigurationModal from '@/components/Modal/Aggregator/EditGameConfigurationModal';
import {
    IndividualGamesFilterPanel,
    IndividualGamesFilterState,
    defaultIndividualGamesFilterState,
} from '@/components/Sheet/aggregator/IndividualGamesFilterPanel';
import { RootState } from '@/lib/store';
import { openModal } from '@/lib/store/slices/modalSlices/Aggregator/editGameConfigurationModalSlice';
import {
    setGames,
    setLoading,
    setSelectedCategoryId,
    setCurrentPage,
    setPageSize,
    setSearchTerm,
    setTotalCount,
} from '@/lib/store/slices/tableSlices/Aggregator/individualGamesTableSlice';

// Helper function for game counts
const getGameCounts = (games: Game[]) => ({
    total: games.length,
    active: games.filter((g) => g.status).length,
});

const IndividualGamesActivationTab: React.FC = () => {
    const dispatch = useDispatch();
    const {
        games,
        loading: isLoading,
        currentPage,
        pageSize: rowsPerPage,
        searchTerm: searchQuery,
        selectedCategoryId,
    } = useSelector((state: RootState) => state.individualGamesTable);

    const [activeCategories, setActiveCategories] = useState<ActiveCategory[]>([]);
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [filters, setFilters] = useState<IndividualGamesFilterState>(
        defaultIndividualGamesFilterState,
    );

    // Load active categories on mount
    useEffect(() => {
        const loadCategories = async () => {
            try {
                const categories = await fetchActiveCategories();
                setActiveCategories(categories);
                if (categories.length > 0 && !selectedCategoryId) {
                    dispatch(setSelectedCategoryId(categories[0].category_value));
                }
            } catch (error) {
                console.error('Failed to load categories:', error);
                toast.error('Failed to load categories');
            }
        };
        loadCategories();
    }, [dispatch, selectedCategoryId]);

    // Load games when category changes
    useEffect(() => {
        const loadGames = async () => {
            if (!selectedCategoryId) return;

            dispatch(setLoading(true));
            try {
                const response = await fetchGamesByCategory(selectedCategoryId, {
                    page: currentPage,
                    page_size: rowsPerPage,
                });
                dispatch(setGames(response.data));
                dispatch(setTotalCount(response.meta.total_count));
            } catch (error) {
                console.error('Failed to load games:', error);
                toast.error('Failed to load games');
            } finally {
                dispatch(setLoading(false));
            }
        };
        loadGames();
    }, [selectedCategoryId, currentPage, rowsPerPage, dispatch]);

    const handleSearchChange = useCallback(
        (query: string) => {
            dispatch(setSearchTerm(query));
        },
        [dispatch],
    );

    const handleFilterClick = useCallback(() => {
        setIsFilterOpen(true);
    }, []);

    const handleFiltersChange = useCallback((newFilters: IndividualGamesFilterState) => {
        setFilters(newFilters);
    }, []);

    const handleEditGame = useCallback(
        (game: Game) => {
            dispatch(openModal({ game, categoryId: selectedCategoryId }));
        },
        [dispatch, selectedCategoryId],
    );

    const handleCategoryChange = useCallback(
        (categoryValue: string) => {
            dispatch(setSelectedCategoryId(categoryValue));
            dispatch(setCurrentPage(1));
        },
        [dispatch],
    );

    const handlePageChange = useCallback(
        (page: number, rows: number) => {
            if (rows !== rowsPerPage) {
                dispatch(setPageSize(rows));
                dispatch(setCurrentPage(1));
            } else {
                dispatch(setCurrentPage(page));
            }
        },
        [dispatch, rowsPerPage],
    );

    // Client-side filtering
    const filteredGames = useMemo(() => {
        return games.filter((game) => {
            const matchesSearch =
                game.game_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                game.provider_name.toLowerCase().includes(searchQuery.toLowerCase());

            if (!matchesSearch) return false;

            const hasGameStatusFilter = filters.gameStatus.active || filters.gameStatus.inactive;
            if (hasGameStatusFilter) {
                const isActive = game.status;
                if (filters.gameStatus.active && !isActive) return false;
                if (filters.gameStatus.inactive && isActive) return false;
            }

            return true;
        });
    }, [games, searchQuery, filters]);

    const gameCounts = useMemo(() => getGameCounts(filteredGames), [filteredGames]);

    return (
        <div className="space-y-4">
            {/* Search and Filter */}
            <div className="flex items-center gap-3">
                <div className="flex-1">
                    <Searchbar
                        triggerType="page"
                        searchTerm={searchQuery}
                        onSearchChange={handleSearchChange}
                        placeholder="Search game name or provider"
                    />
                </div>
                <button
                    onClick={handleFilterClick}
                    className="flex h-[45px] items-center gap-[10px] rounded-[10px] border border-[#E0E0E0] bg-[#EEE] px-5 text-sm font-medium text-[#222222] transition-colors hover:bg-[#e0e0e0]"
                >
                    <FiFilter className="h-4 w-4" />
                    Filter
                </button>
            </div>

            {/* Category Tabs and Content */}
            <div className="rounded-lg bg-white p-4">
                {/* Tabs */}
                <div className="flex items-center justify-between">
                    <div className="flex gap-6">
                        {activeCategories.map((category) => (
                            <button
                                key={category.category_value}
                                onClick={() => handleCategoryChange(category.category_value)}
                                className={`pb-3 text-sm font-medium transition-colors ${
                                    selectedCategoryId === category.category_value
                                        ? 'border-b-2 border-[#2463EB] text-[#2463EB]'
                                        : 'text-[#757575] hover:text-[#222222]'
                                }`}
                            >
                                {category.category_name}
                            </button>
                        ))}
                    </div>

                    {/* Game counts */}
                    <div className="flex items-center gap-4 pb-3 text-sm">
                        <span className="text-[#757575]">
                            Total Games:{' '}
                            <span className="font-medium text-[#222222]">{gameCounts.total}</span>
                        </span>
                        <span className="text-[#757575]">
                            Active Games:{' '}
                            <span className="font-medium text-[#222222]">{gameCounts.active}</span>
                        </span>
                    </div>
                </div>

                {/* Table */}
                <div className="mt-4">
                    <IndividualGamesTable
                        games={filteredGames}
                        loading={isLoading}
                        currentPage={currentPage}
                        totalCount={filteredGames.length}
                        rowsPerPage={rowsPerPage}
                        onPageChange={handlePageChange}
                        onEditGame={handleEditGame}
                    />
                </div>
            </div>

            {/* Edit Game Modal */}
            <EditGameConfigurationModal />

            {/* Filter Panel */}
            <IndividualGamesFilterPanel
                isOpen={isFilterOpen}
                onOpenChange={setIsFilterOpen}
                onFiltersChange={handleFiltersChange}
                currentFilters={filters}
                categories={activeCategories}
            />
        </div>
    );
};

export default IndividualGamesActivationTab;
