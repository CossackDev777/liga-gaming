'use client';

import Searchbar from '@/components/Search/Search';
import CurrenciesManagementFilterPanel, {
    CurrenciesManagementFilterState,
    defaultCurrenciesManagementFilterState,
} from '@/components/Sheet/currenciesManagement/currenciesManagementFilterPanel';
import CurrenciesTable from '@/components/Tables/TransactionWallet/CurrenciesTable';
import { openModal } from '@/lib/store/slices/modalSlices/TransactionWallet/currenciesManagementSlice';
import { Filter, Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { useDispatch } from 'react-redux';

const CurrenciesPage = () => {
    const t = useTranslations('CurrenciesManagement');

    const [searchTerm, setSearchTerm] = useState('');
    const [isFilterOpen, setIsFilterOpen] = useState(false);

    const [filters, setLocalFilters] = useState<CurrenciesManagementFilterState>(
        defaultCurrenciesManagementFilterState,
    );

    const dispatch = useDispatch();

    const handleAddCurrency = () => {
        dispatch(openModal({ mode: 'add' }));
    };

    return (
        <div className="flex flex-col gap-5 px-8 py-7">
            {/* Title and Button */}
            <div className="flex flex-col flex-wrap justify-between gap-3 sm:flex-row sm:items-center">
                <h1 className="text-xl font-semibold">{t('title')}</h1>
                <button
                    type="button"
                    className="bg-primary flex cursor-pointer items-center gap-1 rounded-lg px-5 py-3 text-white duration-200 hover:scale-102"
                    onClick={handleAddCurrency}
                >
                    <Plus className="size-5" />
                    <span className="text-sm font-medium">{t('addButton')}</span>
                </button>
            </div>

            {/* Searchbar and Filter */}
            <div className="flex flex-col flex-wrap justify-between gap-3 sm:flex-row sm:items-center">
                <div className="flex-1">
                    <Searchbar
                        triggerType="page"
                        searchTerm={searchTerm}
                        onSearchChange={setSearchTerm}
                        placeholder={t('searchPlaceholder')}
                    />
                </div>
                <button
                    type="button"
                    className="bg-card border-stroke flex cursor-pointer items-center gap-2 rounded-lg border px-5 py-3 duration-200 hover:scale-102"
                    onClick={() => setIsFilterOpen(true)}
                >
                    <Filter className="size-6" />
                    <span className="text-sm">{t('filterButton')}</span>
                </button>
            </div>

            {/* Table */}
            <CurrenciesTable searchTerm={searchTerm} filters={filters} />

            {/* Filter Sidebar */}
            <CurrenciesManagementFilterPanel
                isOpen={isFilterOpen}
                onOpenChange={setIsFilterOpen}
                currentFilters={filters}
                onFiltersChange={(updatedFilters) => {
                    setLocalFilters(updatedFilters);
                }}
            />
        </div>
    );
};

export default CurrenciesPage;
