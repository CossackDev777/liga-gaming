import React from 'react';

const tabs = [
    { name: 'Contact', id: 'contact' },
    { name: 'Payment', id: 'payment' },
    { name: 'Branding', id: 'branding' },
    { name: 'Localization', id: 'localization' },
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
        <div className="max-w-48">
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
