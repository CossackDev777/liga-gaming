'use client';

import React, { useState } from 'react';
import PaymentConfigTab from './components/PaymentConfigTab';
import QuickDepositTab from './components/QuickDepositTab';
import AcceptPaymentTypeTab from './components/AcceptPaymentTypeTab';

const tabs = [
    { key: 'payment', label: 'Payment' },
    { key: 'quick-deposit', label: 'Quick Deposit' },
    { key: 'accept-payment-type', label: 'Accept Payment Type' },
];

const PaymentSettingsPage: React.FC = () => {
    const [activeTab, setActiveTab] = useState('payment');

    const renderTabContent = () => {
        switch (activeTab) {
            case 'payment':
                return <PaymentConfigTab />;
            case 'quick-deposit':
                return <QuickDepositTab />;
            case 'accept-payment-type':
                return <AcceptPaymentTypeTab />;
            default:
                return <PaymentConfigTab />;
        }
    };

    return (
        <div className="w-full">
            <div className="px-8 py-2">
                <div className="mt-4 flex-shrink-0 space-y-4">
                    <div className="flex items-center justify-between">
                        <h1 className="text-xl font-semibold text-[#222222]">
                            Admin Payment Settings
                        </h1>
                    </div>

                    {/* Custom Tabs */}
                    <div className="flex h-8 w-[578px] flex-shrink-0 items-center justify-center rounded-lg bg-gray-200 p-0.5">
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
                </div>

                <div className="mt-4 flex-1">{renderTabContent()}</div>
            </div>
        </div>
    );
};

export default PaymentSettingsPage;
