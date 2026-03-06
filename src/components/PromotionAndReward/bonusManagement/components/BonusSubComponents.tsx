import React from 'react';

export type BonusTabKey = 'pendingApproval' | 'bonusClaim';

export interface BonusTab {
    key: BonusTabKey;
    label: string;
}

interface BonusTabsProps {
    tabs: BonusTab[];
    activeTab: BonusTabKey;
    onTabChange: (tab: BonusTabKey) => void;
}

export const BonusTabs: React.FC<BonusTabsProps> = ({ tabs, activeTab, onTabChange }) => (
    <div className="flex h-8 w-fit flex-shrink-0 items-center justify-center rounded-lg bg-gray-200 p-0.5">
        {tabs.map((tab) => (
            <button
                key={tab.key}
                onClick={() => onTabChange(tab.key)}
                className={`relative z-10 flex h-7 flex-1 items-center justify-center px-6 text-xs font-medium whitespace-nowrap transition-all duration-200 ${
                    activeTab === tab.key
                        ? 'rounded-md bg-[#2463EB] text-white'
                        : 'text-gray-700 hover:text-gray-900'
                }`}
            >
                {tab.label}
            </button>
        ))}
    </div>
);

interface BonusHeaderProps {
    title: string;
    onCreateClick?: () => void;
    showCreateButton?: boolean;
    createButtonText?: string;
}

export const BonusHeader: React.FC<BonusHeaderProps> = ({
    title,
    onCreateClick,
    showCreateButton = false,
    createButtonText = 'Create Bonus',
}) => (
    <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-[#222222]">{title}</h1>
        {showCreateButton && onCreateClick && (
            <button
                onClick={onCreateClick}
                className="h-[40px] w-[244px] cursor-pointer rounded-[10px] bg-[#2463eb] text-white transition-colors hover:bg-[#1d4ed8]"
            >
                {createButtonText}
            </button>
        )}
    </div>
);
