'use client';

import React, { useState } from 'react';
import SportsConfigurationTab from './components/SportsConfigurationTab';
import LiveCasinoConfigurationTab from './components/LiveCasinoConfigurationTab';

const SportsAndLiveCasinoConfiguration: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'sports' | 'liveCasino'>('sports');

    const tabs = [
        { key: 'sports', label: 'Sports' },
        { key: 'liveCasino', label: 'Live Casino' },
    ];

    const renderTabContent = () => {
        switch (activeTab) {
            case 'sports':
                return <SportsConfigurationTab />;
            case 'liveCasino':
                return <LiveCasinoConfigurationTab />;
            default:
                return <SportsConfigurationTab />;
        }
    };

    return (
        <div className="w-full">
            <div className="px-8 py-2">
                <div className="mt-4 flex-shrink-0 space-y-4">
                    <div className="flex items-center justify-between">
                        <h1 className="text-xl font-semibold text-[#222222]">
                            Sports & Live Casino Configuration
                        </h1>
                    </div>

                    <div className="flex h-8 w-[300px] flex-shrink-0 items-center justify-center rounded-lg bg-gray-200 p-0.5">
                        {tabs.map((tab) => (
                            <button
                                key={tab.key}
                                onClick={() => setActiveTab(tab.key as 'sports' | 'liveCasino')}
                                className={`relative z-10 flex h-7 flex-1 items-center justify-center text-xs font-medium transition-all duration-200 ${
                                    activeTab === tab.key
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

export default SportsAndLiveCasinoConfiguration;
