'use client';

import { useState } from 'react';
import ConfigurationTabs, { TabId } from './ConfigurationTabs';
import ConfigurationViewForm from './contactManagement/ContactViewForm';
import ConfigurationEditForm from './contactManagement/ContactEditForm';
import PaymentView from './PaymentIconConfiguration/PaymentIconView';
import PaymentEditForm from './PaymentIconConfiguration/PaymentIconEdit';
import LocalizationForm from './Localization/LocalizationForm';
import BrandingView from './brandingConfiguration/BrandingConfigurationView';
import BrandingEditWrapper from './brandingConfiguration/components/BrandingEditWrapper';

export default function ConfigurationManagement() {
    const [activeTab, setActiveTab] = useState<TabId>('contact');
    const [isEditMode, setIsEditMode] = useState(false);

    const visibleTabs: TabId[] = ['contact', 'payment', 'branding', 'localization'];

    return (
        <div className="mx-8 mt-7 min-h-screen rounded-lg bg-white">
            <div className="flex gap-8 p-5">
                <ConfigurationTabs
                    activeTab={activeTab}
                    onTabChange={(tab: TabId) => {
                        setActiveTab(tab);
                        setIsEditMode(false);
                    }}
                    visibleTabs={visibleTabs}
                />

                <div className="flex-1">
                    {activeTab === 'contact' ? (
                        isEditMode ? (
                            <ConfigurationEditForm
                                configurationId="0d944344-e2d9-4c88-a9bb-1046edeaa539"
                                onCancel={() => setIsEditMode(false)}
                                onSaveSuccess={() => setIsEditMode(false)}
                            />
                        ) : (
                            <ConfigurationViewForm onEdit={() => setIsEditMode(true)} />
                        )
                    ) : activeTab === 'payment' ? (
                        isEditMode ? (
                            <PaymentEditForm
                                onCancel={() => setIsEditMode(false)}
                                onSaveSuccess={() => setIsEditMode(false)}
                            />
                        ) : (
                            <PaymentView onEdit={() => setIsEditMode(true)} />
                        )
                    ) : activeTab === 'branding' ? (
                        isEditMode ? (
                            <BrandingEditWrapper
                                onCancel={() => setIsEditMode(false)}
                                onSaveSuccess={() => setIsEditMode(false)}
                            />
                        ) : (
                            <BrandingView onEdit={() => setIsEditMode(true)} />
                        )
                    ) : activeTab === 'localization' ? (
                        <LocalizationForm />
                    ) : (
                        <div className="text-gray-500">Tab not implemented yet.</div>
                    )}
                </div>
            </div>
        </div>
    );
}
