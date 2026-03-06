'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Filter } from 'lucide-react';
import Searchbar from '@/components/Search/Search';
import CmsFixContentTab from '@/components/AnnouncementCms/contentManagement/contentTableView/components/CmsFixContentTab';
import CmsSpecContentTab from '@/components/AnnouncementCms/contentManagement/contentTableView/components/CmsSpecContentTab';
import FixContentFilterPanel, {
    FixContentFilterState,
    defaultFixContentFilterState,
} from '@/components/Sheet/cmsManagement/FixContentFilterPanel';
import CreateFixContent from '@/components/AnnouncementCms/contentManagement/createFixContent/page';
import CreateSpecificContent from '../createSpecificContent/page';
import EditFixContent from '@/components/AnnouncementCms/contentManagement/editFixContent/page';
export default function ContentTableView() {
    const [searchTerm, setSearchTerm] = useState('');
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [activeTab, setActiveTab] = useState('fixcontent');
    const [fixFilters, setFixFilters] = useState<FixContentFilterState>(
        defaultFixContentFilterState,
    );
    const [isCreate, setIsCreate] = useState(0);
    const [isEdit, setIsEdit] = useState(0);
    const [editFixContentId, setEditFixContentId] = useState<string | null>(null);
    const t = useTranslations('contentManagement');
    const tabs = [
        { key: 'fixcontent', label: 'Fix Content' },
        { key: 'speccontent', label: 'Specific Content' },
    ];

    const handleFilterClick = () => {
        setIsFilterOpen(true);
    };

    const handleSearchChange = (term: string) => {
        setSearchTerm(term);
    };
    const renderTabContent = () => {
        switch (activeTab) {
            case 'fixcontent':
                return (
                    <CmsFixContentTab
                        searchTerm={searchTerm}
                        filters={fixFilters}
                        setEditView={() => setIsEdit(1)}
                        setFixContentId={(id: string) => setEditFixContentId(id)}
                    />
                );
            case 'speccontent':
                return <CmsSpecContentTab />;
            default:
                return (
                    <CmsFixContentTab
                        searchTerm={searchTerm}
                        filters={fixFilters}
                        setEditView={() => setIsEdit(1)}
                        setFixContentId={(id: string) => setEditFixContentId(id)}
                    />
                );
        }
    };

    const renderFilterPanel = () => {
        switch (activeTab) {
            case 'fixcontent':
                return (
                    <FixContentFilterPanel
                        isOpen={isFilterOpen}
                        onOpenChange={setIsFilterOpen}
                        currentFilters={fixFilters}
                        onFiltersChange={setFixFilters}
                    />
                );
            case 'speccontent':
                return <div></div>;
            default:
                return null;
        }
    };

    return (
        <>
            {isCreate == 1 ? (
                <CreateFixContent setTableView={() => setIsCreate(0)} />
            ) : isCreate == 2 ? (
                <CreateSpecificContent />
            ) : isEdit == 1 ? (
                <EditFixContent
                    setTableView={() => setIsEdit(0)}
                    editFixContentId={editFixContentId}
                />
            ) : (
                <div className="w-full px-8 py-2">
                    <div className="mt-4 space-y-4">
                        <div className="flex items-center justify-between">
                            <h1 className="text-xl font-semibold text-[#222222]">{t('title')}</h1>

                            {activeTab === 'fixcontent' && (
                                <button
                                    onClick={() => setIsCreate(1)}
                                    className="h-[40px] w-[244px] cursor-pointer gap-5 rounded-[10px] bg-[#2463eb] text-white hover:bg-[#1d4ed8]"
                                >
                                    {t('addfixcontent')}
                                </button>
                            )}

                            {activeTab === 'speccontent' && (
                                <button
                                    onClick={() => setIsCreate(2)}
                                    className="h-[40px] w-[244px] cursor-pointer gap-5 rounded-[10px] bg-[#2463eb] text-white hover:bg-[#1d4ed8]"
                                >
                                    {t('addspecicontent')}
                                </button>
                            )}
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
                                    placeholder="Search announcement"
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

                        <div className="mt-4 flex-1">{renderTabContent()}</div>
                    </div>

                    {renderFilterPanel()}
                </div>
            )}
        </>
    );
}
