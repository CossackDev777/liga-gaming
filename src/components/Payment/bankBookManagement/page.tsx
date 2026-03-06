'use client';

import React, { useState } from 'react';
import { Filter } from 'lucide-react';
import { useSelector } from 'react-redux';
import Searchbar from '@/components/Search/Search';
import BankBookRecordTab from './components/BankBookRecordTab';
import BankBookSummaryTab from './components/BankBookSummaryTab';
import BankBookRecordDetailsPage from './components/BankBookRecordDetails';
import { BankAccount } from '@/types/paymentTypes';
import { RootState } from '@/lib/store';
import {
    BankBookRecordFilterPanel,
    BankBookSummaryFilterPanel,
    BankBookRecordFilterState,
    BankBookSummaryFilterState,
    defaultBankBookRecordFilterState,
    defaultBankBookSummaryFilterState,
} from '@/components/Sheet/payment/bankBookManagementFilterPanel';

const BankBookManagementPage: React.FC = () => {
    const [activeTab, setActiveTab] = useState('records');
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedAccount, setSelectedAccount] = useState<BankAccount | null>(null);

    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [recordFilters, setRecordFilters] = useState<BankBookRecordFilterState>(
        defaultBankBookRecordFilterState,
    );
    const [summaryFilters, setSummaryFilters] = useState<BankBookSummaryFilterState>(
        defaultBankBookSummaryFilterState,
    );

    const { tenantId } = useSelector((state: RootState) => state.tenantConfiguration);

    const tabs = [
        { key: 'records', label: 'Bank Book Record' },
        { key: 'summary', label: 'Bank Book Summary' },
    ];

    const handleFilterClick = () => {
        setIsFilterOpen(true);
    };

    const handleSearchChange = (term: string) => {
        setSearchTerm(term);
    };

    const handleAccountClick = (account: BankAccount) => {
        console.log('Main page - Account clicked:', account);
        setSelectedAccount(account);
    };

    const handleBackToList = () => {
        setSelectedAccount(null);
    };

    const handleRecordFiltersChange = (filters: BankBookRecordFilterState) => {
        setRecordFilters(filters);
    };

    const handleSummaryFiltersChange = (filters: BankBookSummaryFilterState) => {
        setSummaryFilters(filters);
    };

    if (selectedAccount) {
        return (
            <BankBookRecordDetailsPage
                account={selectedAccount}
                onBack={handleBackToList}
                tenantId={tenantId || ''}
            />
        );
    }

    const renderTabContent = () => {
        switch (activeTab) {
            case 'records':
                return (
                    <BankBookRecordTab
                        searchTerm={searchTerm}
                        onSearchChange={handleSearchChange}
                        onAccountClick={handleAccountClick}
                        filters={recordFilters}
                    />
                );
            case 'summary':
                return <BankBookSummaryTab searchTerm={searchTerm} filters={summaryFilters} />;
            default:
                return (
                    <BankBookRecordTab
                        searchTerm={searchTerm}
                        onSearchChange={handleSearchChange}
                        onAccountClick={handleAccountClick}
                        filters={recordFilters}
                    />
                );
        }
    };

    const renderFilterPanel = () => {
        switch (activeTab) {
            case 'records':
                return (
                    <BankBookRecordFilterPanel
                        isOpen={isFilterOpen}
                        onOpenChange={setIsFilterOpen}
                        onFiltersChange={handleRecordFiltersChange}
                        currentFilters={recordFilters}
                        tenantId={tenantId}
                    />
                );
            case 'summary':
                return (
                    <BankBookSummaryFilterPanel
                        isOpen={isFilterOpen}
                        onOpenChange={setIsFilterOpen}
                        onFiltersChange={handleSummaryFiltersChange}
                        currentFilters={summaryFilters}
                        tenantId={tenantId}
                    />
                );
            default:
                return null;
        }
    };

    return (
        <div className="w-full">
            <div className="px-8 py-2">
                <div className="mt-4 flex-shrink-0 space-y-4">
                    <div className="flex items-center justify-between">
                        <h1 className="text-xl font-semibold text-[#222222]">
                            Bank Book Management
                        </h1>
                    </div>

                    <div className="flex h-8 w-[400px] flex-shrink-0 items-center justify-center rounded-lg bg-gray-200 p-0.5">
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

                    <div className="flex items-center justify-between gap-3">
                        <div className="w-full">
                            <Searchbar
                                triggerType="header"
                                color="#ffffff"
                                searchTerm={searchTerm}
                                onSearchChange={handleSearchChange}
                                placeholder="Search bank book"
                            />
                        </div>
                        <div className="flex gap-2">
                            <button
                                className="flex h-[45px] items-center justify-center gap-[10px] rounded-[10px] border border-[#E0E0E0] bg-[#EEE] px-5 transition-colors hover:bg-gray-200"
                                onClick={handleFilterClick}
                            >
                                <Filter className="h-4 w-4" />
                                <span>Filter</span>
                            </button>
                        </div>
                    </div>
                </div>

                <div className="mt-4 flex-1">{renderTabContent()}</div>
            </div>

            {/* Render appropriate filter panel */}
            {renderFilterPanel()}
        </div>
    );
};

export default BankBookManagementPage;
