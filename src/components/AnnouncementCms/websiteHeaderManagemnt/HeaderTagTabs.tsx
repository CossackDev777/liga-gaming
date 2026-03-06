import React from 'react';

export const tabs = [
    { name: 'Meta Tag', id: 'metatag' },
    { name: 'Link Tag', id: 'linktag' },
    { name: 'Structure Data', id: 'structuredata' },
    { name: 'Custom Script', id: 'customscript' },
] as const;

export type TabId = (typeof tabs)[number]['id'];

interface ConfigurationTabsProps {
    activeTab: TabId;
    onTabChange: (tabId: TabId) => void;
    visibleTabs?: TabId[];
}

const ConfigurationTabs: React.FC<ConfigurationTabsProps> = ({
    activeTab,
    onTabChange,
    visibleTabs,
}) => {
    const filteredTabs = visibleTabs ? tabs.filter((tab) => visibleTabs.includes(tab.id)) : tabs;

    return (
        <div className="w-full max-w-48">
            {filteredTabs.map((tab) => (
                <button
                    key={tab.id}
                    onClick={() => onTabChange(tab.id)}
                    className={`mb-2 w-full rounded-lg px-3 py-2 text-left text-base transition-colors duration-150 ${
                        activeTab === tab.id
                            ? 'bg-blue-50 font-semibold text-blue-700'
                            : 'text-gray-600 hover:bg-gray-50'
                    }`}
                >
                    {tab.name}
                </button>
            ))}
        </div>
    );
};

export default ConfigurationTabs;
