import { categories, games } from '@/data/mock/PromotionAndReward/gameCategories';
import * as Tabs from '@radix-ui/react-tabs';
import { useState } from 'react';
import Image from 'next/image';

type TabType = (typeof categories)[number];

const getTotalCount = (category: string) => {
    return games.filter((g) => g.category === category && g.isEnabled).length;
};

const GameConfiguration = () => {
    const [tab, setTab] = useState<TabType>(categories[0]);

    return (
        <div className="space-y-8">
            <div className="space-y-3">
                <h2 className="text-lg font-semibold">Game Configuration</h2>
                <p className="text-sm text-gray-500">
                    Number of games currently selected for promotions in each category
                </p>
                <div className="flex flex-wrap gap-5">
                    {categories.map((category) => (
                        <div key={category} className="border-card rounded-lg border px-4 py-2">
                            <p>
                                {category}: 0/{getTotalCount(category)}
                            </p>
                        </div>
                    ))}
                </div>
            </div>

            <Tabs.Root value={tab} onValueChange={setTab} className="w-full">
                <Tabs.List className="flex border-b border-gray-200">
                    {categories.map((tab: TabType) => (
                        <Tabs.Trigger
                            key={tab}
                            value={tab}
                            className="hover:text-primary data-[state=active]:border-primary data-[state=active]:text-primary border-b-2 border-transparent px-4 py-2 text-sm font-medium text-gray-600 focus:outline-none"
                        >
                            {tab}
                        </Tabs.Trigger>
                    ))}
                </Tabs.List>
                {categories.map((tabItem: TabType) => (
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
                                                    src="https://placehold.co/100x50/png"
                                                    alt="Game image"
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
                                        </div>
                                    ))}
                            </div>
                        </div>
                    </Tabs.Content>
                ))}
            </Tabs.Root>
        </div>
    );
};

export default GameConfiguration;
