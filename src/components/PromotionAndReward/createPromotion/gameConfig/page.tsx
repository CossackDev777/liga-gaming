import { useState, useEffect } from 'react';
import * as Tabs from '@radix-ui/react-tabs';
import * as Checkbox from '@radix-ui/react-checkbox';
import { useFormContext, useWatch } from 'react-hook-form';
import { FaCheck } from 'react-icons/fa6';
import Image from 'next/image';

import {
    getGamesByCategory,
    getActiveCategories,
} from '@/data/api/PromotionAndReward/createPromotion';
import { GameData } from '@/types/promotionManagementTypes';

type Game = {
    id: string;
    name: string;
    category: string;
    provider: string;
    isEnabled: boolean;
    image_url?: string;
};

type CategoryMapping = {
    value: string;
    name: string;
};

const GameConfig = () => {
    const {
        setValue,
        formState: { errors },
        watch,
    } = useFormContext();
    const watchedGameConfig = useWatch({ name: 'gameConfig' });
    const selectedCategories = watch('categories') as string[] | undefined;
    const selectedLanguage = watch('selectedLanguage') as string | undefined;
    const currency = watch('currency') as
        | { currencyCode: string; [key: string]: unknown }[]
        | undefined;

    const [categoryMappings, setCategoryMappings] = useState<CategoryMapping[]>([]);
    const [games, setGames] = useState<Game[]>([]);
    const [isGamesLoading, setIsGamesLoading] = useState<boolean>(false);
    const [tab, setTab] = useState<string>('');

    useEffect(() => {
        const fetchCategoryMappings = async () => {
            try {
                const response = await getActiveCategories();
                const mappings = response.categories.map((cat) => ({
                    value: cat.category_value,
                    name: cat.category_name,
                }));
                setCategoryMappings(mappings);
            } catch (error) {
                console.error('Failed to fetch category mappings:', error);
                setCategoryMappings([]);
            }
        };

        fetchCategoryMappings();
    }, []);

    useEffect(() => {
        const fetchGamesForCategories = async () => {
            if (!selectedCategories || selectedCategories.length === 0) {
                setGames([]);
                setTab('');
                return;
            }

            if (!selectedLanguage || !currency || currency.length === 0) {
                return;
            }

            try {
                setIsGamesLoading(true);
                const currencyCode = currency[0].currencyCode;
                const gamePromises = selectedCategories.map((category) =>
                    getGamesByCategory(category, selectedLanguage, currencyCode),
                );
                const responses = await Promise.all(gamePromises);

                const allGames: Game[] = [];
                responses.forEach((response, index) => {
                    const categoryValue = selectedCategories[index];
                    const mappedGames = response.data.map((game: GameData) => ({
                        id: game.game_id,
                        name: game.name,
                        category: categoryValue,
                        provider: game.provider_name,
                        isEnabled: game.is_active,
                        image_url: game.image_url,
                    }));
                    allGames.push(...mappedGames);
                });

                setGames(allGames);
                setTab(selectedCategories[0]);
            } catch (error) {
                console.error('Failed to fetch games:', error);
                setGames([]);
            } finally {
                setIsGamesLoading(false);
            }
        };

        fetchGamesForCategories();
    }, [selectedCategories, selectedLanguage, currency]);

    useEffect(() => {
        games.forEach((game) => {
            if (!game.isEnabled && watchedGameConfig?.[game.category]?.[game.id]) {
                setValue(`gameConfig.${game.category}.${game.id}`, false);
            }
        });
    }, [watchedGameConfig, setValue, games]);

    const getCategoryName = (categoryValue: string): string => {
        const mapping = categoryMappings.find((m) => m.value === categoryValue);
        return mapping?.name || categoryValue;
    };

    const getSelectedCount = (category: string) => {
        const categoryGames = games.filter((g) => g.category === category);
        return categoryGames.filter((g) => watchedGameConfig?.[category]?.[g.id]).length;
    };

    const getTotalCount = (category: string) => {
        return games.filter((g) => g.category === category && g.isEnabled).length;
    };

    const handleSelectAll = (category: string, checked: boolean) => {
        const categoryGames = games.filter((g) => g.category === category && g.isEnabled);
        categoryGames.forEach((g) => {
            setValue(`gameConfig.${category}.${g.id}`, checked);
        });
    };

    const isAllSelected = (category: string) => {
        const categoryGames = games.filter((g) => g.category === category && g.isEnabled);
        return (
            categoryGames.length > 0 &&
            categoryGames.every((g) => watchedGameConfig?.[category]?.[g.id])
        );
    };

    if (!selectedCategories || selectedCategories.length === 0) {
        return (
            <div className="space-y-8">
                <div className="space-y-3">
                    <div className="space-y-1">
                        <h2 className="text-lg font-semibold text-gray-900">Game Configuration</h2>
                        <p className="text-sm text-gray-500">
                            Please select categories in Promotion Configuration to see available
                            games
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <div className="space-y-3">
                <div className="space-y-1">
                    <h2 className="text-lg font-semibold text-gray-900">Game Configuration</h2>
                    <p className="text-sm text-gray-500">
                        Number of games currently selected for promotions in each category
                    </p>
                </div>
                {errors.gameConfig?.message && (
                    <p className="text-sm text-red-500">{String(errors.gameConfig.message)}</p>
                )}

                {isGamesLoading ? (
                    <p className="text-sm text-gray-500">Loading games...</p>
                ) : (
                    <div className="flex flex-wrap gap-5">
                        {selectedCategories.map((category) => (
                            <div key={category} className="border-card rounded-lg border px-4 py-2">
                                <p>
                                    {getCategoryName(category)}: {getSelectedCount(category)}/
                                    {getTotalCount(category)}
                                </p>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <Tabs.Root value={tab} onValueChange={setTab} className="w-full">
                <Tabs.List className="flex border-b border-gray-200">
                    {selectedCategories.map((categoryTab) => (
                        <Tabs.Trigger
                            key={categoryTab}
                            value={categoryTab}
                            className="hover:text-primary data-[state=active]:border-primary data-[state=active]:text-primary border-b-2 border-transparent px-4 py-2 text-sm font-medium text-gray-600 focus:outline-none"
                        >
                            {getCategoryName(categoryTab)}
                        </Tabs.Trigger>
                    ))}
                </Tabs.List>
                {selectedCategories.map((tabItem) => (
                    <Tabs.Content key={tabItem} value={tabItem} className="space-y-4 pt-4">
                        {/* Games Grid */}
                        <div className="max-h-96 overflow-y-auto">
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                {games
                                    .filter((g) => g.category === tabItem)
                                    .map((game) => (
                                        <div
                                            key={game.id}
                                            className={`border-stroke flex items-center justify-between gap-2 rounded-lg border p-2 ${
                                                !game.isEnabled ? 'opacity-50' : ''
                                            }`}
                                        >
                                            <div className="flex items-center gap-3 overflow-hidden">
                                                <Image
                                                    src={
                                                        game.image_url ||
                                                        'https://placehold.co/100x50/png'
                                                    }
                                                    alt={game.name}
                                                    width={100}
                                                    height={50}
                                                    className="shrink-0 rounded-md object-cover"
                                                />
                                                <div className="flex-1 space-y-1 truncate">
                                                    <p className="truncate font-medium">
                                                        {game.name}
                                                    </p>
                                                    <div className="bg-primary/20 w-fit rounded px-2 py-1">
                                                        <p className="text-primary text-xs">
                                                            {game.provider}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                            <Checkbox.Root
                                                checked={
                                                    watchedGameConfig?.[tabItem]?.[game.id] || false
                                                }
                                                onCheckedChange={(checked) => {
                                                    if (game.isEnabled) {
                                                        setValue(
                                                            `gameConfig.${tabItem}.${game.id}`,
                                                            checked,
                                                        );
                                                    }
                                                }}
                                                disabled={!game.isEnabled}
                                                className="data-[state=checked]:border-primary data-[state=checked]:bg-primary flex size-5 shrink-0 items-center justify-center rounded border border-gray-300 bg-white disabled:opacity-50"
                                            >
                                                <Checkbox.Indicator className="text-white">
                                                    <FaCheck size={12} />
                                                </Checkbox.Indicator>
                                            </Checkbox.Root>
                                        </div>
                                    ))}
                            </div>
                        </div>

                        {/* Select All Checkbox */}
                        <label className="flex w-fit items-center gap-2">
                            <Checkbox.Root
                                checked={isAllSelected(tabItem)}
                                onCheckedChange={(checked) =>
                                    handleSelectAll(tabItem, checked as boolean)
                                }
                                className="data-[state=checked]:border-primary data-[state=checked]:bg-primary flex size-5 items-center justify-center rounded border border-gray-300 bg-white"
                            >
                                <Checkbox.Indicator className="text-white">
                                    <FaCheck size={12} />
                                </Checkbox.Indicator>
                            </Checkbox.Root>
                            <span className="text-sm font-medium select-none">Select All</span>
                        </label>
                    </Tabs.Content>
                ))}
            </Tabs.Root>
        </div>
    );
};

export default GameConfig;
