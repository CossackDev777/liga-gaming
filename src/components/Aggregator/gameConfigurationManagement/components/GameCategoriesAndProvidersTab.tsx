'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { toast } from 'react-toastify';
import { FiFilter } from 'react-icons/fi';
import Searchbar from '@/components/Search/Search';
import GameCategoriesTab from './GameCategoriesTab';
import GameProvidersTab from './GameProvidersTab';
import SetupCredentialModal from '@/components/Modal/Aggregator/SetupCredentialModal';
import {
    GameProviderFilterPanel,
    GameCategoryFilterPanel,
    GameProviderFilterState,
    GameCategoryFilterState,
    defaultGameProviderFilterState,
    defaultGameCategoryFilterState,
} from '@/components/Sheet/aggregator/GameProviderFilterPanel';
import {
    GameCategory,
    GameProvider,
    fetchGameCategories,
    fetchGameProviders,
    saveGameConfiguration,
} from '@/data/api/Aggregator/gameConfigurationApi';

const getCategoryCounts = (categories: GameCategory[]) => ({
    total: categories.length,
    active: categories.filter((c) => c.is_active).length,
});

const getProviderCounts = (providers: GameProvider[]) => ({
    total: providers.length,
    active: providers.filter((p) => p.is_active).length,
});

const GameCategoriesAndProvidersTab: React.FC = () => {
    const [activeSubTab, setActiveSubTab] = useState<'categories' | 'providers'>('categories');
    const [categories, setCategories] = useState<GameCategory[]>([]);
    const [providers, setProviders] = useState<GameProvider[]>([]);
    const [originalCategories, setOriginalCategories] = useState<GameCategory[]>([]);
    const [originalProviders, setOriginalProviders] = useState<GameProvider[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [isCredentialModalOpen, setIsCredentialModalOpen] = useState(false);
    const [selectedProvider, setSelectedProvider] = useState<GameProvider | null>(null);
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [providerFilters, setProviderFilters] = useState<GameProviderFilterState>(
        defaultGameProviderFilterState,
    );
    const [categoryFilters, setCategoryFilters] = useState<GameCategoryFilterState>(
        defaultGameCategoryFilterState,
    );

    useEffect(() => {
        const loadData = async () => {
            setIsLoading(true);
            try {
                const [categoriesData, providersData] = await Promise.all([
                    fetchGameCategories(),
                    fetchGameProviders(),
                ]);
                setCategories(categoriesData);
                setProviders(providersData);
                setOriginalCategories(JSON.parse(JSON.stringify(categoriesData)));
                setOriginalProviders(JSON.parse(JSON.stringify(providersData)));
            } catch (error) {
                console.error('Failed to load data:', error);
                toast.error('Failed to load configuration data');
            } finally {
                setIsLoading(false);
            }
        };
        loadData();
    }, []);

    const handleCategoryChange = useCallback(
        (
            categoryId: string,
            field: 'is_active' | 'selected_level',
            value: boolean | string | null,
        ) => {
            setCategories((prev) =>
                prev.map((cat) => {
                    if (cat.tenant_category_config_id === categoryId) {
                        if (field === 'is_active' && value === false) {
                            return { ...cat, is_active: false, selected_level: null };
                        }
                        return { ...cat, [field]: value };
                    }
                    return cat;
                }),
            );
        },
        [],
    );

    const handleProviderChange = useCallback((providerId: string, isActive: boolean) => {
        setProviders((prev) =>
            prev.map((prov) =>
                prov.tenant_game_provider_config_id === providerId
                    ? { ...prov, is_active: isActive }
                    : prov,
            ),
        );
    }, []);

    const handleSetupCredential = useCallback((provider: GameProvider) => {
        setSelectedProvider(provider);
        setIsCredentialModalOpen(true);
    }, []);

    const handleCloseCredentialModal = useCallback(() => {
        setIsCredentialModalOpen(false);
        setSelectedProvider(null);
    }, []);

    const handleCredentialSuccess = useCallback((providerId: string) => {
        setProviders((prev) =>
            prev.map((prov) =>
                prov.tenant_game_provider_config_id === providerId ? { ...prov } : prov,
            ),
        );
        toast.success('Provider credentials saved');
    }, []);

    const handleFilterClick = useCallback(() => {
        setIsFilterOpen(true);
    }, []);

    const handleFiltersChange = useCallback((filters: GameProviderFilterState) => {
        setProviderFilters(filters);
    }, []);

    const handleCategoryFiltersChange = useCallback((filters: GameCategoryFilterState) => {
        setCategoryFilters(filters);
    }, []);

    const handleSearchChange = useCallback((query: string) => {
        setSearchQuery(query);
    }, []);

    const handleSaveChanges = useCallback(async () => {
        setIsSaving(true);
        try {
            const categoryPayload = categories.map((cat) => ({
                tenant_category_config_id: cat.tenant_category_config_id,
                is_active: cat.is_active,
                selected_level: cat.selected_level,
            }));

            const providerPayload = providers.map((prov) => ({
                tenant_game_provider_config_id: prov.tenant_game_provider_config_id,
                is_active: prov.is_active,
            }));

            const result = await saveGameConfiguration(categoryPayload, providerPayload);

            if (result.success) {
                toast.success('Configuration saved successfully');
                setOriginalCategories(JSON.parse(JSON.stringify(categories)));
                setOriginalProviders(JSON.parse(JSON.stringify(providers)));
            } else {
                const errorResult = result as { success: boolean; errors?: string[] };
                errorResult.errors?.forEach((error) => toast.error(error));
            }
        } catch (error) {
            console.error('Failed to save configuration:', error);
            toast.error('Failed to save configuration');
        } finally {
            setIsSaving(false);
        }
    }, [categories, providers]);

    const handleDiscard = useCallback(() => {
        setCategories(JSON.parse(JSON.stringify(originalCategories)));
        setProviders(JSON.parse(JSON.stringify(originalProviders)));
        toast.info('Changes discarded');
    }, [originalCategories, originalProviders]);

    const hasChanges = useMemo(
        () =>
            JSON.stringify(categories) !== JSON.stringify(originalCategories) ||
            JSON.stringify(providers) !== JSON.stringify(originalProviders),
        [categories, providers, originalCategories, originalProviders],
    );

    const filteredProviders = useMemo(() => {
        return providers.filter((provider) => {
            const matchesSearch = provider.provider_name
                .toLowerCase()
                .includes(searchQuery.toLowerCase());

            if (!matchesSearch) return false;

            const hasProviderStatusFilter =
                providerFilters.providerStatus.active || providerFilters.providerStatus.inactive;
            if (hasProviderStatusFilter) {
                if (providerFilters.providerStatus.active && !provider.is_active) return false;
                if (providerFilters.providerStatus.inactive && provider.is_active) return false;
            }

            return true;
        });
    }, [providers, searchQuery, providerFilters]);

    const filteredCategories = useMemo(() => {
        return categories.filter((category) => {
            const matchesSearch = category.category_name
                .toLowerCase()
                .includes(searchQuery.toLowerCase());
            if (!matchesSearch) return false;

            const hasCategoryStatusFilter =
                categoryFilters.categoryStatus.active || categoryFilters.categoryStatus.inactive;
            if (hasCategoryStatusFilter) {
                if (categoryFilters.categoryStatus.active && !category.is_active) return false;
                if (categoryFilters.categoryStatus.inactive && category.is_active) return false;
            }

            const hasFeaturedPositionFilter =
                categoryFilters.featuredPosition.top1 ||
                categoryFilters.featuredPosition.top2 ||
                categoryFilters.featuredPosition.top3 ||
                categoryFilters.featuredPosition.none;
            if (hasFeaturedPositionFilter) {
                const position = category.selected_level;
                const positionMap: Record<string, string> = {
                    TOP_1: 'top1',
                    TOP_2: 'top2',
                    TOP_3: 'top3',
                };
                const filterKey = position ? positionMap[position] : 'none';
                if (
                    !categoryFilters.featuredPosition[
                        filterKey as keyof typeof categoryFilters.featuredPosition
                    ]
                ) {
                    return false;
                }
            }

            return true;
        });
    }, [categories, searchQuery, categoryFilters]);

    const categoryCounts = useMemo(() => getCategoryCounts(categories), [categories]);
    const providerCounts = useMemo(() => getProviderCounts(providers), [providers]);
    const currentCounts = activeSubTab === 'categories' ? categoryCounts : providerCounts;

    return (
        <div className="space-y-4">
            <div className="flex items-center gap-3">
                <div className="flex-1">
                    <Searchbar
                        triggerType="page"
                        searchTerm={searchQuery}
                        onSearchChange={handleSearchChange}
                        placeholder={
                            activeSubTab === 'providers'
                                ? 'Search Aggregator / Provider'
                                : 'Search Categories'
                        }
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

            <div className="rounded-lg bg-white p-4">
                <div className="flex items-center justify-between">
                    <div className="flex gap-6">
                        <button
                            onClick={() => setActiveSubTab('categories')}
                            className={`pb-3 text-sm font-medium transition-colors ${
                                activeSubTab === 'categories'
                                    ? 'border-b-2 border-[#2463EB] text-[#2463EB]'
                                    : 'text-[#757575] hover:text-[#222222]'
                            }`}
                        >
                            Game Categories
                        </button>
                        <button
                            onClick={() => setActiveSubTab('providers')}
                            className={`pb-3 text-sm font-medium transition-colors ${
                                activeSubTab === 'providers'
                                    ? 'border-b-2 border-[#2463EB] text-[#2463EB]'
                                    : 'text-[#757575] hover:text-[#222222]'
                            }`}
                        >
                            Game Providers
                        </button>
                    </div>

                    <div className="flex items-center gap-4 text-sm">
                        <span className="text-[#757575]">
                            Toggle {activeSubTab === 'categories' ? 'Game' : 'Provider'}:{' '}
                            <span className="font-medium text-[#222222]">
                                {currentCounts.total}
                            </span>
                        </span>
                        <span className="text-[#757575]">
                            Active {activeSubTab === 'categories' ? 'Game' : 'Provider'}:{' '}
                            <span className="font-medium text-[#222222]">
                                {currentCounts.active}
                            </span>
                        </span>
                    </div>
                </div>

                {isLoading ? (
                    <div className="flex h-40 items-center justify-center">
                        <span className="text-[#757575]">Loading...</span>
                    </div>
                ) : activeSubTab === 'categories' ? (
                    <GameCategoriesTab
                        categories={filteredCategories}
                        onCategoryChange={handleCategoryChange}
                    />
                ) : (
                    <GameProvidersTab
                        providers={filteredProviders}
                        onProviderChange={handleProviderChange}
                        onSetupCredential={handleSetupCredential}
                    />
                )}
            </div>

            <div className="flex justify-end gap-3">
                <button
                    onClick={handleDiscard}
                    disabled={!hasChanges || isSaving}
                    className="rounded-md border border-[#e0e0e0] bg-white px-6 py-2 text-sm font-medium text-[#222222] transition-colors hover:bg-[#f5f5f5] disabled:cursor-not-allowed disabled:opacity-50"
                >
                    Discard
                </button>
                <button
                    onClick={handleSaveChanges}
                    disabled={!hasChanges || isSaving}
                    className="rounded-md bg-[#2463EB] px-6 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1d4fc7] disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {isSaving ? 'Saving...' : 'Save Changes'}
                </button>
            </div>

            <SetupCredentialModal
                isOpen={isCredentialModalOpen}
                onClose={handleCloseCredentialModal}
                provider={selectedProvider}
                tenantCurrency="PHP"
                onSuccess={() => {
                    if (selectedProvider) {
                        handleCredentialSuccess(selectedProvider.tenant_game_provider_config_id);
                    }
                }}
            />

            {activeSubTab === 'providers' ? (
                <GameProviderFilterPanel
                    isOpen={isFilterOpen}
                    onOpenChange={setIsFilterOpen}
                    onFiltersChange={handleFiltersChange}
                    currentFilters={providerFilters}
                />
            ) : (
                <GameCategoryFilterPanel
                    isOpen={isFilterOpen}
                    onOpenChange={setIsFilterOpen}
                    onFiltersChange={handleCategoryFiltersChange}
                    currentFilters={categoryFilters}
                />
            )}
        </div>
    );
};

export default GameCategoriesAndProvidersTab;
