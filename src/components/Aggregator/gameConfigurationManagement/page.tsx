'use client';

import React, { useState } from 'react';
import GameCategoriesAndProvidersTab from './components/GameCategoriesAndProvidersTab';
import IndividualGamesActivationTab from './components/IndividualGamesActivationTab';

const GameConfigurationManagementPage: React.FC = () => {
    const [activeMainTab, setActiveMainTab] = useState('categories-providers');

    const mainTabs = [
        { key: 'categories-providers', label: 'Game Categories & Providers' },
        { key: 'individual-games', label: 'Individual Games Activation' },
    ];

    const renderTabContent = () => {
        switch (activeMainTab) {
            case 'categories-providers':
                return <GameCategoriesAndProvidersTab />;
            case 'individual-games':
                return <IndividualGamesActivationTab />;
            default:
                return <GameCategoriesAndProvidersTab />;
        }
    };

    return (
        <div className="w-full">
            <div className="px-8 py-2">
                <div className="mt-4 flex-shrink-0 space-y-4">
                    <div className="flex items-center justify-between">
                        <h1 className="text-xl font-semibold text-[#222222]">
                            Game Configuration Management
                        </h1>
                    </div>

                    <div className="flex h-8 w-[450px] flex-shrink-0 items-center justify-center rounded-lg bg-gray-200 p-0.5">
                        {mainTabs.map((tab) => (
                            <button
                                key={tab.key}
                                onClick={() => setActiveMainTab(tab.key)}
                                className={`relative z-10 flex h-7 flex-1 items-center justify-center text-xs font-medium transition-all duration-200 ${
                                    activeMainTab === tab.key
                                        ? 'rounded-md bg-[#2463EB] text-white'
                                        : 'text-gray-700 hover:text-gray-900'
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="mt-4 flex-1">{renderTabContent()}</div>
            </div>
        </div>
    );
};

export default GameConfigurationManagementPage;
