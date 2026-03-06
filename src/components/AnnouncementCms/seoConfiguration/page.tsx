'use client';

import { useState, useCallback, useEffect } from 'react';
import { Filter } from 'lucide-react';

import Searchbar from '@/components/Search/Search';
import SeoConfigurationTable, {
    SeoRow,
} from '@/components/Tables/AnnouncementCms/SeoManagement/SeoConfigurationTable';
import SeoFilterPanel, {
    SeoFilterState,
    defaultSeoFilterState,
} from '@/components/Sheet/announcementManagement/SeoFilterPanel';
import EditSeoConfiguration from '@/components/AnnouncementCms/seoConfiguration/EditSeoConfiguration';
import { getSeoConfigs, SeoConfigParams } from '@/services/seoService/seoService';

export default function SeoConfigurationPage() {
    const [searchTerm, setSearchTerm] = useState('');
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [filters, setFilters] = useState<SeoFilterState>(defaultSeoFilterState);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [data, setData] = useState<SeoRow[]>([]);
    const [totalCount, setTotalCount] = useState(0);
    const [loading, setLoading] = useState(false);
    const [isEdit, setIsEdit] = useState(false);
    const [editSeoId, setEditSeoId] = useState<string | null>(null);
    const [editDomainId, setEditDomainId] = useState<string | null>(null);
    const [selectedRow, setSelectedRow] = useState<SeoRow | null>(null);

    const fetchSeoConfigs = useCallback(async () => {
        setLoading(true);
        try {
            const params: SeoConfigParams = {
                page: currentPage,
                page_size: pageSize,
            };

            if (searchTerm) {
                params.search = searchTerm;
            }

            if (filters.statuses) {
                const selectedStatuses = Object.entries(filters.statuses)
                    .filter(([, isSelected]) => isSelected)
                    .map(([status]) => status);

                if (selectedStatuses.length === 1) {
                    if (selectedStatuses[0] === 'configured') {
                        params.status = 'ACTIVE';
                    } else if (selectedStatuses[0] === 'not_configured') {
                        params.status = 'NOT_CONFIGURED';
                    }
                }
            }

            if (filters.usernameSort) {
                params.sort_by = 'updated_at';
                params.order = filters.usernameSort;
            }

            const response = await getSeoConfigs(params);

            setData(response.data);
            setTotalCount(response.total);
        } catch (error) {
            console.error('Failed to fetch SEO configurations:', error);
        } finally {
            setLoading(false);
        }
    }, [currentPage, pageSize, searchTerm, filters]);

    useEffect(() => {
        fetchSeoConfigs();
    }, [fetchSeoConfigs]);

    const handleFilterClick = () => {
        setIsFilterOpen(true);
    };

    const handleSearchChange = (term: string) => {
        setSearchTerm(term);
        setCurrentPage(1);
    };

    const handlePageChange = useCallback(
        (newPage: number, newPageSize: number) => {
            if (newPageSize !== pageSize) {
                setPageSize(newPageSize);
                setCurrentPage(1);
            } else {
                setCurrentPage(newPage);
            }
        },
        [pageSize],
    );

    const handleEdit = (id: string) => {
        const row = data.find((row) => row.id === id);
        if (row) {
            setEditSeoId(id);
            setEditDomainId(row.domainId);
            setSelectedRow(row);
            setIsEdit(true);
        }
    };

    const handleFiltersChange = (newFilters: SeoFilterState) => {
        setFilters(newFilters);
        setCurrentPage(1);
    };

    if (isEdit && selectedRow) {
        return (
            <EditSeoConfiguration
                setTableView={() => setIsEdit(false)}
                editSeoId={editSeoId}
                domainId={editDomainId}
                initialData={selectedRow}
            />
        );
    }

    return (
        <div className="w-full px-8 py-2">
            <div className="mt-4 space-y-4">
                <div className="flex items-center justify-between">
                    <h1 className="text-xl font-semibold text-[#222222]">SEO Configuration</h1>
                </div>

                <div className="flex items-center justify-between gap-3">
                    <div className="w-full">
                        <Searchbar
                            triggerType="header"
                            color="#ffffff"
                            searchTerm={searchTerm}
                            onSearchChange={handleSearchChange}
                            placeholder="Search domain url / title template / canonical url"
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

                <div className="mt-4 flex-1">
                    <SeoConfigurationTable
                        loading={loading}
                        currentPage={currentPage}
                        totalCount={totalCount}
                        rowsPerPage={pageSize}
                        onPageChange={handlePageChange}
                        data={data}
                        onEdit={handleEdit}
                    />
                </div>
            </div>

            <SeoFilterPanel
                isOpen={isFilterOpen}
                onOpenChange={setIsFilterOpen}
                currentFilters={filters}
                onFiltersChange={handleFiltersChange}
            />
        </div>
    );
}
