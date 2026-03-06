import React from 'react';
import {
    Filter,
    Users,
    CreditCard,
    Wallet,
    TrendingUp,
    TrendingDown,
    DollarSign,
    LucideIcon,
} from 'lucide-react';
import Searchbar from '@/components/Search/Search';
import { formatCurrency } from '@/utils/formatters';

interface SummaryStats {
    totalDepositCount: number;
    totalDepositMembers: number;
    totalDepositAmount: number;
    totalMembersWhoWithdrew: number;
    totalWithdrawalCount: number;
    totalWithdrawalAmount: number;
}

interface SummaryItem {
    label: string;
    value: number | string;
    icon: LucideIcon;
}

interface ReportHeaderProps {
    title: string;
}

export const ReportHeader: React.FC<ReportHeaderProps> = ({ title }) => (
    <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-[#222222]">{title}</h1>
    </div>
);

interface SummaryCardProps {
    label: string;
    value: number | string;
    icon: LucideIcon;
}

const SummaryCard: React.FC<SummaryCardProps> = ({ label, value, icon: Icon }) => (
    <div className="h-[98px] rounded-[15px] border border-[#E0E0E0] bg-white p-6">
        <div className="flex items-center space-x-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-orange-500">
                <Icon className="h-6 w-6 text-black" />
            </div>
            <div>
                <p className="text-[14px] font-[500] text-[#757575]">{label}</p>
                <p className="text-[22px] font-[700] text-[#2463EB]">
                    {typeof value === 'number' ? value.toLocaleString() : value}
                </p>
            </div>
        </div>
    </div>
);

interface SummaryCardsProps {
    stats: SummaryStats;
}

export const SummaryCards: React.FC<SummaryCardsProps> = ({ stats }) => {
    const summaryItems: SummaryItem[] = [
        { label: 'Total Deposit Count', value: stats.totalDepositCount, icon: TrendingUp },
        { label: 'Total Deposit Members', value: stats.totalDepositMembers, icon: Users },
        {
            label: 'Total Deposit Amount',
            value: formatCurrency(stats.totalDepositAmount),
            icon: DollarSign,
        },
        { label: 'Total Members Who Withdrew', value: stats.totalMembersWhoWithdrew, icon: Users },
        { label: 'Total Withdrawal Count', value: stats.totalWithdrawalCount, icon: TrendingDown },
        {
            label: 'Total Withdrawal Amount',
            value: formatCurrency(stats.totalWithdrawalAmount),
            icon: Wallet,
        },
    ];

    return (
        <div className="grid grid-cols-3 gap-6">
            {summaryItems.map((item) => (
                <SummaryCard key={item.label} {...item} />
            ))}
        </div>
    );
};

interface Tab {
    key: string;
    label: string;
}

interface ReportsTabsProps {
    tabs: Tab[];
    activeTab: string;
    onTabChange: (tabKey: string) => void;
}

export const ReportsTabs: React.FC<ReportsTabsProps> = ({ tabs, activeTab, onTabChange }) => (
    <div className="flex h-8 w-[400px] flex-shrink-0 items-center justify-center rounded-lg bg-gray-200 p-0.5">
        {tabs.map((tab) => (
            <button
                key={tab.key}
                onClick={() => onTabChange(tab.key)}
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
);

interface SearchAndFilterBarProps {
    searchTerm: string;
    onSearchChange: (term: string) => void;
    onFilterClick: () => void;
    activeTab: string;
    placeholder?: string;
}

export const SearchAndFilterBar: React.FC<SearchAndFilterBarProps> = ({
    searchTerm,
    onSearchChange,
    onFilterClick,
    activeTab,
    placeholder,
}) => (
    <div className="flex items-center justify-between gap-3">
        <div className="w-full">
            <Searchbar
                triggerType="header"
                color="#ffffff"
                searchTerm={searchTerm}
                onSearchChange={onSearchChange}
                placeholder={
                    placeholder ||
                    (activeTab === 'withdrawal'
                        ? 'Search withdrawal reports (username, affiliate code, reference, etc.)'
                        : 'Search deposit reports (username, affiliate code, reference, etc.)')
                }
            />
        </div>
        <div className="flex gap-2">
            <button
                className="flex h-[45px] items-center justify-center gap-[10px] rounded-[10px] border border-[#E0E0E0] bg-[#EEE] px-5 transition-colors hover:bg-gray-200"
                onClick={onFilterClick}
                aria-label="Open filter panel"
            >
                <Filter className="h-4 w-4" />
                <span>Filter</span>
            </button>
        </div>
    </div>
);

export const DepositPlaceholder: React.FC = () => (
    <div className="flex h-64 items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-gray-50">
        <div className="text-center">
            <CreditCard className="mx-auto mb-4 h-12 w-12 text-gray-400" />
            <h3 className="mb-2 text-lg font-medium text-gray-900">Deposit Reports</h3>
            <p className="text-gray-500">
                Deposit report functionality will be updated in the deposit PR
            </p>
        </div>
    </div>
);

interface ErrorDisplayProps {
    error: string;
    onRetry: () => void;
}

export const ErrorDisplay: React.FC<ErrorDisplayProps> = ({ error, onRetry }) => (
    <div className="px-8 py-2">
        <div className="rounded-md border border-red-200 bg-red-50 p-4">
            <h3 className="font-medium text-red-800">Error Loading Reports</h3>
            <p className="mt-1 text-red-600">{error}</p>
            <button
                onClick={onRetry}
                className="mt-2 rounded bg-red-600 px-4 py-2 text-white hover:bg-red-700"
                aria-label="Retry loading reports"
            >
                Retry
            </button>
        </div>
    </div>
);
