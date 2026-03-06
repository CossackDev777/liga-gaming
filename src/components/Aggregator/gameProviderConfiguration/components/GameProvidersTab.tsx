'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import { FiFilter } from 'react-icons/fi';
import { useDispatch, useSelector } from 'react-redux';
import Searchbar from '@/components/Search/Search';
import {
    fetchGameProviders,
    GameProvider,
    ListGameProvidersParams,
} from '@/data/api/Aggregator/gameProviderApi';
import GameProvidersTable from '@/components/Tables/Aggregator/GameProvidersTable';
import {
    GameProviderConfigFilterPanel,
    GameProviderConfigFilterState,
    defaultGameProviderConfigFilterState,
} from '@/components/Sheet/aggregator/GameProviderConfigFilterPanel';
import { RootState } from '@/lib/store';
import {
    setProviders,
    setLoading,
    setCurrentPage,
    setPageSize,
    setSearchTerm,
    setPaginationData,
    setError,
} from '@/lib/store/slices/tableSlices/Aggregator/gameProvidersTableSlice';

interface GameProvidersTabProps {
    onEditProvider: (providerId: string) => void;
}

const GameProvidersTab: React.FC<GameProvidersTabProps> = ({ onEditProvider }) => {
    const dispatch = useDispatch();
    const {
        providers,
        loading: isLoading,
        currentPage,
        pageSize: rowsPerPage,
        searchTerm: searchQuery,
        totalCount,
        error,
    } = useSelector((state: RootState) => state.gameProvidersTable);

    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [filters, setFilters] = useState<GameProviderConfigFilterState>(
        defaultGameProviderConfigFilterState,
    );
    const [debouncedSearch, setDebouncedSearch] = useState(searchQuery);

    // Debounce search value
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchQuery);
        }, 300);

        return () => clearTimeout(timer);
    }, [searchQuery]);

    // Determine status filter from filter panel state
    const getStatusFilter = useCallback((): ListGameProvidersParams['status'] => {
        if (filters.status.all || (!filters.status.active && !filters.status.inactive)) {
            return 'ALL';
        }
        if (filters.status.active && !filters.status.inactive) {
            return 'ACTIVE';
        }
        if (filters.status.inactive && !filters.status.active) {
            return 'INACTIVE';
        }
        return 'ALL';
    }, [filters.status]);

    // Load providers from API
    const loadProviders = useCallback(async () => {
        dispatch(setLoading(true));
        dispatch(setError(null));

        try {
            const params: ListGameProvidersParams = {
                page: currentPage,
                limit: rowsPerPage,
                search: debouncedSearch || undefined,
                status: getStatusFilter(),
            };

            const response = await fetchGameProviders(params);

            dispatch(setProviders(response.data));
            dispatch(
                setPaginationData({
                    total: response.total,
                    totalPages: response.total_pages,
                    page: response.page,
                }),
            );
        } catch (err) {
            const errorMessage =
                err instanceof Error ? err.message : 'Failed to load game providers';
            console.error('Failed to load providers:', err);
            dispatch(setError(errorMessage));
            toast.error(errorMessage);
        } finally {
            dispatch(setLoading(false));
        }
    }, [dispatch, currentPage, rowsPerPage, debouncedSearch, getStatusFilter]);

    // Reload when dependencies change
    useEffect(() => {
        loadProviders();
    }, [loadProviders]);

    // AC4: Search functionality
    const handleSearchChange = useCallback(
        (query: string) => {
            dispatch(setSearchTerm(query));
        },
        [dispatch],
    );

    const handleFilterClick = useCallback(() => {
        setIsFilterOpen(true);
    }, []);

    const handleFiltersChange = useCallback((newFilters: GameProviderConfigFilterState) => {
        setFilters(newFilters);
    }, []);

    // AC6: Edit action - calls parent callback
    const handleEditProviderClick = useCallback(
        (provider: GameProvider) => {
            onEditProvider(provider.id);
        },
        [onEditProvider],
    );

    // AC7: Pagination - server-side
    const handlePageChange = useCallback(
        (page: number, rows: number) => {
            if (rows !== rowsPerPage) {
                dispatch(setPageSize(rows));
            } else {
                dispatch(setCurrentPage(page));
            }
        },
        [dispatch, rowsPerPage],
    );

    return (
        <div className="space-y-4">
            {/* AC4: Search and Filter */}
            <div className="flex items-center gap-3">
                <div className="flex-1">
                    <Searchbar
                        triggerType="page"
                        searchTerm={searchQuery}
                        onSearchChange={handleSearchChange}
                        placeholder="Search Game Providers, Configuration Type, Status"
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

            {/* Error State */}
            {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-4">
                    <p className="text-sm text-red-600">{error}</p>
                    <button
                        onClick={loadProviders}
                        className="mt-2 text-sm font-medium text-red-700 underline hover:no-underline"
                    >
                        Try again
                    </button>
                </div>
            )}

            {/* AC2: Provider Table - now uses server-side pagination */}
            <div className="rounded-lg bg-white p-4">
                <GameProvidersTable
                    providers={providers}
                    loading={isLoading}
                    currentPage={currentPage}
                    totalCount={totalCount}
                    rowsPerPage={rowsPerPage}
                    onPageChange={handlePageChange}
                    onEditProvider={handleEditProviderClick}
                />
            </div>

            {/* AC3: Filter Panel */}
            <GameProviderConfigFilterPanel
                isOpen={isFilterOpen}
                onOpenChange={setIsFilterOpen}
                onFiltersChange={handleFiltersChange}
                currentFilters={filters}
            />
        </div>
    );
};

export default GameProvidersTab;
