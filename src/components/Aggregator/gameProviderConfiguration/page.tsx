'use client';

import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import GameProvidersTab from './components/GameProvidersTab';
import ConnectionHealthTab from './components/ConnectionHealthTab';
import AddEditGameProvider from './components/AddEditGameProvider';
import { RootState } from '@/lib/store';
import {
    openAddMode,
    openEditMode,
} from '@/lib/store/slices/modalSlices/Aggregator/gameProviderFormSlice';

const GameProviderConfigurationPage: React.FC = () => {
    const dispatch = useDispatch();
    const { viewMode, editProviderId } = useSelector((state: RootState) => state.gameProviderForm);

    // AC1: Default to Game Providers tab
    const [activeTab, setActiveTab] = useState('game-providers');

    const tabs = [
        { key: 'game-providers', label: 'Game Providers' },
        { key: 'connection-health', label: 'Connection Health' },
    ];

    // AC1: Add Provider button handler
    const handleAddProvider = () => {
        dispatch(openAddMode());
    };

    // Edit provider handler (called from GameProvidersTab)
    const handleEditProvider = (providerId: string) => {
        dispatch(openEditMode(providerId));
    };

    const renderTabContent = () => {
        switch (activeTab) {
            case 'game-providers':
                return <GameProvidersTab onEditProvider={handleEditProvider} />;
            case 'connection-health':
                return <ConnectionHealthTab />;
            default:
                return <GameProvidersTab onEditProvider={handleEditProvider} />;
        }
    };

    // If in add or edit mode, show the form instead of listing
    if (viewMode === 'add' || viewMode === 'edit') {
        return <AddEditGameProvider mode={viewMode} providerId={editProviderId || undefined} />;
    }

    return (
        <div className="w-full">
            <div className="px-8 py-2">
                <div className="mt-4 flex-shrink-0 space-y-4">
                    {/* AC1: Page title */}
                    <div className="flex items-center justify-between">
                        <h1 className="text-xl font-semibold text-[#222222]">
                            Game Provider Configuration
                        </h1>
                    </div>

                    {/* Tabs and Add Button Row */}
                    <div className="flex items-center justify-between">
                        {/* Tab Switcher */}
                        <div className="flex h-8 w-[350px] flex-shrink-0 items-center justify-center rounded-lg bg-gray-200 p-0.5">
                            {tabs.map((tab) => (
                                <button
                                    key={tab.key}
                                    onClick={() => setActiveTab(tab.key)}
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

                        {/* AC1 & AC5: Add Provider Button */}
                        <button
                            onClick={handleAddProvider}
                            className="flex h-[40px] items-center gap-2 rounded-[10px] bg-[#2463EB] px-4 text-sm font-medium text-white transition-colors hover:bg-[#1d4ed8]"
                        >
                            <Plus size={18} />
                            Add Provider
                        </button>
                    </div>
                </div>

                {/* Tab Content */}
                <div className="mt-4 flex-1">{renderTabContent()}</div>
            </div>
        </div>
    );
};

export default GameProviderConfigurationPage;
