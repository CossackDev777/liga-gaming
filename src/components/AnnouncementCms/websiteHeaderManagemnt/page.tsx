'use client';

import { useState } from 'react';
import { useDispatch } from 'react-redux';
import ConfigurationTabs, { TabId, tabs } from './HeaderTagTabs';
import MetaTagTableView from './Metatag/MetatagTableview';
import LinkTagTableView from './Linktag/LinktagTableview';
import StructureDataTableView from './StructureData/StructureDataTableView';
import CustomScriptTableView from './CustomScript/CustomScriptTableView';
import { CirclePlus } from 'lucide-react';
import { openModal } from '@/lib/store/slices/modalSlices/AnnouncementCms/metaTagModalSlice';
import { openModal as openLinkTagModal } from '@/lib/store/slices/modalSlices/AnnouncementCms/linkTagModalSlice';
import { openModal as openStructureDataModal } from '@/lib/store/slices/modalSlices/AnnouncementCms/structureDataModalSlice';

export default function WebsiteHeaderManagement() {
    const dispatch = useDispatch();
    const [activeTab, setActiveTab] = useState<TabId>('metatag');
    const [isLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const visibleTabs: TabId[] = ['metatag', 'linktag', 'structuredata', 'customscript'];

    const handlePageChange = (newPage: number, newPageSize: number) => {
        if (newPageSize !== rowsPerPage) {
            setRowsPerPage(newPageSize);
            setCurrentPage(1);
        } else {
            setCurrentPage(newPage);
        }
    };

    const currentTabDetails = tabs.find((tab) => tab.id === activeTab);
    const currentTitle = currentTabDetails ? currentTabDetails.name : 'Header Management';

    return (
        <div className="mx-8 mt-7 rounded-2xl bg-white">
            <div className="flex min-h-screen gap-6 p-5">
                <ConfigurationTabs
                    activeTab={activeTab}
                    onTabChange={setActiveTab}
                    visibleTabs={visibleTabs}
                />

                <div className="flex-1">
                    <div className="mb-5 flex items-center justify-between">
                        <h1 className="text-xl text-gray-900 capitalize">{currentTitle}</h1>

                        {/* === Meta Tag Add Button === */}
                        {activeTab === 'metatag' && (
                            <button
                                type="button"
                                className="text-primary flex items-center gap-2"
                                onClick={() =>
                                    dispatch(openModal({ mode: 'add', metaTagId: null }))
                                }
                            >
                                <CirclePlus size={20} strokeWidth={2} />
                                <span className="text-lg font-medium">Add Meta Tag</span>
                            </button>
                        )}

                        {/* === Link Tag Add Button === */}
                        {activeTab === 'linktag' && (
                            <button
                                type="button"
                                className="text-primary flex items-center gap-2"
                                onClick={() =>
                                    dispatch(
                                        openLinkTagModal({
                                            mode: 'add',
                                            linkTagId: null,
                                            linkTagData: null,
                                        }),
                                    )
                                }
                            >
                                <CirclePlus size={20} strokeWidth={2} />
                                <span className="text-lg font-medium">Add Link Tag</span>
                            </button>
                        )}

                        {/* === Structure Data Add Button (NEW) === */}
                        {activeTab === 'structuredata' && (
                            <button
                                type="button"
                                className="text-primary flex items-center gap-2"
                                onClick={() =>
                                    dispatch(
                                        openStructureDataModal({
                                            mode: 'add',
                                            structureDataId: null,
                                            structureData: null,
                                        }),
                                    )
                                }
                            >
                                <CirclePlus size={20} strokeWidth={2} />
                                <span className="text-lg font-medium">Add Structure Data</span>
                            </button>
                        )}
                    </div>

                    {/* === Meta Tag Table View === */}
                    {activeTab === 'metatag' && (
                        <div className="relative mt-4">
                            <div className="absolute inset-x-0 top-0 overflow-x-auto overflow-y-visible rounded-xl">
                                <div className="w-full">
                                    <MetaTagTableView
                                        isLoading={isLoading}
                                        currentPage={currentPage}
                                        rowsPerPage={rowsPerPage}
                                        onPageChange={handlePageChange}
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* === Link Tag Table View === */}
                    {activeTab === 'linktag' && (
                        <div className="relative mt-4">
                            <div className="absolute inset-x-0 top-0 overflow-x-auto overflow-y-visible rounded-xl">
                                <div className="w-full">
                                    <LinkTagTableView
                                        isLoading={isLoading}
                                        currentPage={currentPage}
                                        rowsPerPage={rowsPerPage}
                                        onPageChange={handlePageChange}
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* === Structure Data Table View (NEW) === */}
                    {activeTab === 'structuredata' && (
                        <div className="relative mt-4">
                            <div className="absolute inset-x-0 top-0 overflow-x-auto overflow-y-visible rounded-xl">
                                <div className="w-full">
                                    <StructureDataTableView
                                        isLoading={isLoading}
                                        currentPage={currentPage}
                                        rowsPerPage={rowsPerPage}
                                        onPageChange={handlePageChange}
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'customscript' && (
                        <div className="relative mt-4">
                            <div className="absolute inset-x-0 top-0 overflow-x-auto overflow-y-visible rounded-xl">
                                <div className="w-full">
                                    <CustomScriptTableView
                                        isLoading={isLoading}
                                        currentPage={currentPage}
                                        rowsPerPage={rowsPerPage}
                                        onPageChange={handlePageChange}
                                    />
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
