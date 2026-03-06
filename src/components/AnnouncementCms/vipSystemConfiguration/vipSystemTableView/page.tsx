'use client';

import { FC, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Filter } from 'lucide-react';
import Searchbar from '@/components/Search/Search';
import VipSystemConfigurationTable from '@/components/Tables/AnnouncementCms/VipSystemConfigurationTable';
import VipSystemFilterPanel, {
    VipSystemFilterState,
} from '@/components/Sheet/vipSystemConfiguration/vipSystemFilterPanel';

interface VipSystemTableViewPageProps {
    setCreateView: () => void;
    setEditView: () => void;
    setEditVipSystemId: (id: string) => void;
    filters: VipSystemFilterState;
    setFilters: (filters: VipSystemFilterState) => void;
    currentPage: number;
    pageSize: number;
    totalCount: number;
    isLoading: boolean;
    onPageChange: (newPage: number, newPageSize: number) => void;
}

const VipSystemTableView: FC<VipSystemTableViewPageProps> = ({
    setCreateView,
    setEditView,
    setEditVipSystemId,
    filters,
    setFilters,
    currentPage,
    pageSize,
    totalCount,
    isLoading,
    onPageChange,
}) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const t = useTranslations('vipSystemConfiguration');
    const handleFilterClick = () => {
        setIsFilterOpen(true);
    };

    const handleSearchChange = (term: string) => {
        setSearchTerm(term);
    };

    return (
        <>
            <div className="w-full px-8 py-2">
                <div className="mt-4 space-y-4">
                    <div className="flex items-center justify-between">
                        <h1 className="text-xl font-semibold text-[#222222]">{t('title')}</h1>
                        <button
                            onClick={setCreateView}
                            className="h-[40px] w-[244px] cursor-pointer gap-5 rounded-[10px] bg-[#2463eb] text-white hover:bg-[#1d4ed8]"
                        >
                            {t('addButtonTitle')}
                        </button>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                        <div className="w-full">
                            <Searchbar
                                triggerType="header"
                                color="#ffffff"
                                searchTerm={searchTerm}
                                onSearchChange={handleSearchChange}
                                placeholder="Search VipSystemConfiguration"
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

                    <VipSystemFilterPanel
                        isOpen={isFilterOpen}
                        onOpenChange={setIsFilterOpen}
                        currentFilters={filters}
                        onFiltersChange={(updatedFilters) => {
                            setFilters(updatedFilters);
                        }}
                    />

                    <div className="mt-4 flex-1">
                        <VipSystemConfigurationTable
                            loading={isLoading}
                            currentPage={currentPage}
                            totalCount={totalCount}
                            rowsPerPage={pageSize}
                            onPageChange={onPageChange}
                            setEditView={setEditView}
                            setEditVipSystemId={setEditVipSystemId}
                        />
                    </div>
                </div>
            </div>
        </>
    );
};

export default VipSystemTableView;
