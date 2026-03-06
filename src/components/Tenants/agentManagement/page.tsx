"use client"

import { useState, useEffect } from 'react'
import { AppDispatch } from '@/lib/store'
import { useDispatch } from 'react-redux';
import { useTranslations } from "next-intl";
import { openModal as openAgentAddModal } from "@/lib/store/slices/modalSlices/Tenant/agentAddModalSlice";
import { fetchAgents } from '@/data/api/Tenant/agentManagementTable';
import { setAgentManagementTable } from '@/lib/store/slices/tableSlices/Tenant/agentManagementTableSlice';
import Searchbar from '@/components/Search/Search';
import { Filter } from 'lucide-react';
import AgentFilterPanel, { AgentFilterState, defaultAgentFilterState } from '@/components/Sheet/agentManagement/agentFilterPanel';
import AgentManagementTable from '@/components/Tables/Tenant/AgentManagementTable';
import { AgentFullInfoType } from '@/types/agentTypes';
import AgentSettingsPage from './components/agentSettingsPage';

export default function AgentManagementPage() {
    const dispatch = useDispatch<AppDispatch>();
    const t = useTranslations("agentManagement");

    const [loading, setLoading] = useState<boolean>(false);
    const [, setError] = useState<string | null>(null);

    const [currentPage, setCurrentPage] = useState<number>(1);
    const [, setTotalPages] = useState<number>(1);
    const [totalCount, setTotalCount] = useState<number>(1);
    const [pageSize, setPageSize] = useState<number>(20);

    const [totalAgents, setTotalAgents] = useState<number | null>(null);
    const [totalPlayers, setTotalPlayers] = useState<number | null>(null);
    const [totalCreditUnit, setTotalCreditUnit] = useState<number | null>(null);

    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedAgentForSettings, setSelectedAgentForSettings] = useState<AgentFullInfoType | null>(null);
    const [showAgentSettings, setShowAgentSettings] = useState<boolean>(false);

    const [filters, setFilters] = useState<AgentFilterState>(defaultAgentFilterState);

    useEffect(() => {
        const loadData = async () => {
            setLoading(true);
            setError(null);
            try {
                const data = await fetchAgents({
                    page: currentPage,
                    page_size: pageSize,
                    search: filters?.searchTerm,
                    // status: filters?.status || '',
                    // parent_id: ,
                    // min_balance: ,
                    // max_balance,
                    // sort_by,
                    // sort_dir,
                    // include
                });

                setTotalAgents(data.summary.total_agents);
                setTotalPlayers(data.summary.total_players);
                setTotalCreditUnit(data.summary.total_balance);

                dispatch(setAgentManagementTable(data.agents));

                setCurrentPage(data.page);
                setTotalPages(data.total_pages);
                setTotalCount(data.total_count);
            } catch (err) {
                console.error("Error fetching agents:", err);
                setError(err instanceof Error ? err.message : "Failed to fetch agents");
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, [currentPage, pageSize, filters, dispatch]);

    const handlePageChange = (newPage: number, newPageSize: number) => {
        if (newPageSize !== pageSize) {
            setPageSize(newPageSize);
            setCurrentPage(1);
        } else {
            setCurrentPage(newPage);
        }
    };

    const handleSearchChange = (value: string) => {
        setSearchTerm(value);
        setFilters(prevFilters => ({
            ...prevFilters,
            searchTerm: value,
        }));
    };

    const handleBackFromSettings = () => {
        setShowAgentSettings(false);
        setSelectedAgentForSettings(null);
    };

    const handleAugentSettings = (agent: AgentFullInfoType) => {
        setSelectedAgentForSettings(agent);
        setShowAgentSettings(true);
    };

    if (showAgentSettings && selectedAgentForSettings) {
        return (
            <div className="w-full px-8 py-6">
                <AgentSettingsPage agent={selectedAgentForSettings} onBack={handleBackFromSettings} />
            </div>
        );
    }

    const totalsLoaded =
        totalAgents !== null && totalPlayers !== null && totalCreditUnit !== null;

    return (
        <div className="w-full">
            <div className="px-8 py-2">
                <div className="space-y-4 mt-4">
                    <div className="flex items-center justify-between">
                        <h1 className="text-xl font-semibold text-[#222222]">
                            {t('title')}
                        </h1>
                        <button
                            onClick={() => dispatch(openAgentAddModal())}
                            className="bg-[#2463eb] hover:bg-[#1d4ed8] text-white h-[40px] w-[244px] rounded-[10px] gap-5 cursor-pointer"
                        >
                            {t('addButtonTitle')}
                        </button>
                    </div>
                </div>

                <div className="space-y-4 mt-4">
                    {!loading && totalsLoaded ? (
                        <div className="flex items-center gap-5">
                            <div className='p-5 bg-white rounded-md w-[350px]'>
                                <p className='text-gray-500'>Total Agents</p>
                                <p className='text-4xl font-semibold'>{totalAgents?.toLocaleString()}</p>
                            </div>
                            <div className='p-5 bg-white rounded-md w-[350px]'>
                                <p className='text-gray-500'>Total Players</p>
                                <p className='text-4xl font-semibold'>{totalPlayers?.toLocaleString()}</p>
                            </div>
                            <div className='p-5 bg-white rounded-md w-[350px]'>
                                <p className='text-gray-500'>Total Credit Unit</p>
                                <p className='text-4xl font-semibold'>{totalCreditUnit?.toLocaleString()}</p>
                            </div>
                        </div>
                    ) : (
                        <div className="flex items-center gap-5">
                            <div className='p-5 bg-white rounded-md w-[350px]'>
                                <p className='text-gray-500'>Total Agents</p>
                                <div className="animate-spin rounded-full h-10 w-8 border-b-2 border-blue-600 mx-auto"></div>
                            </div>
                            <div className='p-5 bg-white rounded-md w-[350px]'>
                                <p className='text-gray-500'>Total Players</p>
                                <div className="animate-spin rounded-full h-10 w-8 border-b-2 border-blue-600 mx-auto"></div>
                            </div>
                            <div className='p-5 bg-white rounded-md w-[350px]'>
                                <p className='text-gray-500'>Total Credit Unit</p>
                                <div className="animate-spin rounded-full h-10 w-8 border-b-2 border-blue-600 mx-auto"></div>
                            </div>
                        </div>
                    )}

                    <div className="mt-4">
                        <div className="flex items-center justify-between gap-3">
                            <div className="w-full">
                                <Searchbar
                                    triggerType="header"
                                    color="#ffffff"
                                    searchTerm={searchTerm}
                                    onSearchChange={handleSearchChange}
                                />
                            </div>
                            <button
                                className="flex items-center rounded-md hover:bg-gray-50 w-[110px] bg-[#eeeeee] h-[35px] justify-center cursor-pointer"
                                onClick={() => setIsFilterOpen(true)}
                            >
                                <Filter className="w-4 h-4" />
                                <span className="pl-2">Filter</span>
                            </button>
                        </div>
                    </div>

                    {(loading || !totalsLoaded) && (
                        <div className="p-8 text-center">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                            <p className="mt-2 text-gray-600">Loading ...</p>
                        </div>
                    )}

                    <AgentFilterPanel
                        isOpen={isFilterOpen}
                        onOpenChange={setIsFilterOpen}
                        currentFilters={filters}
                        onFiltersChange={(updatedFilters) => {
                            setSearchTerm(updatedFilters.searchTerm ? updatedFilters.searchTerm : '');
                            setFilters(updatedFilters);
                            setCurrentPage(1);
                        }}
                    />

                    {!loading && totalsLoaded && (
                        <div className="mt-4">
                            <AgentManagementTable
                                loading={loading}
                                currentPage={currentPage}
                                totalCount={totalCount}
                                rowsPerPage={pageSize}
                                onPageChange={handlePageChange}
                                onAgentSettings={handleAugentSettings}
                            />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
