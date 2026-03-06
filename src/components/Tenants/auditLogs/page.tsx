import Searchbar from '@/components/Search/Search';
import {
    AuditFilterState,
    AuditLogFilterPanel,
    defaultAuditFilterState,
} from '@/components/Sheet/auditManagement/auditLogFilterPanel';
import AuditLogsTable from '@/components/Tables/Tenant/AuditLogsTable';
import { fetchAuditData } from '@/data/api/Tenant/auditLogsTable';
import { Audit } from '@/types/auditTypes';
import { Filter } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function AuditLogsPage() {
    const tenantId = 'admin';
    const [isFilterOpen, setIsFilterOpen] = useState<boolean>(false);
    const [loading, setLoading] = useState<boolean>(false);
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [totalCount, setTotalCount] = useState<number>(0);
    const [, setTotalPages] = useState<number>();
    const [pageSize, setPageSize] = useState<number>(10);
    const [, setError] = useState<string | null>('');
    const [audits, setAudits] = useState<Audit[]>([]);
    const [filters, setFilters] = useState<AuditFilterState>(defaultAuditFilterState);

    // Replace unused states with constants
    const startDate: number | null = null;
    const endDate: number | null = null;
    const eventType: string = '';
    const operatorId: string = '';

    const handlePageChange = (newPage: number, newPageSize: number) => {
        if (newPageSize !== pageSize) {
            setPageSize(newPageSize);
            setCurrentPage(1);
        } else {
            setCurrentPage(newPage);
        }
    };

    const handleSearchChange = (value: string) => {
        setFilters((prevFilters) => ({
            ...prevFilters,
            searchTerm: value,
        }));
        setCurrentPage(1);
    };

    useEffect(() => {
        const loadData = async () => {
            setLoading(true);
            setError(null);
            try {
                const data = await fetchAuditData({
                    tenantId: tenantId,
                    start_date: startDate,
                    end_date: endDate,
                    event_type: eventType,
                    operator_id: operatorId,
                    page: currentPage,
                    page_size: pageSize,
                    search: filters.searchTerm,
                });
                setAudits(data.items);
                setCurrentPage(data.page);
                setTotalPages(data.total_pages);
                setTotalCount(data.total_count);
            } catch (err) {
                console.error('Error fetching users:', err);
                setError(err instanceof Error ? err.message : 'Failed to fetch users');
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, [currentPage, filters, pageSize, tenantId, startDate, endDate, eventType, operatorId]);

    return (
        <div className="w-full">
            <div className="px-8 py-2">
                <div className="mt-4 space-y-4">
                    <div className="flex items-center justify-between">
                        <h1 className="text-xl font-semibold text-[#222222]">Audit Logs</h1>
                    </div>
                    <div className="mt-4">
                        <div className="flex items-center justify-between gap-3">
                            <div className="w-full">
                                <Searchbar
                                    triggerType="page"
                                    color="#ffffff"
                                    searchTerm={filters.searchTerm || ''}
                                    onSearchChange={handleSearchChange}
                                />
                            </div>
                            <button
                                className="flex h-[35px] w-[110px] cursor-pointer items-center justify-center rounded-md bg-[#eeeeee] hover:bg-gray-50"
                                onClick={() => setIsFilterOpen(true)}
                            >
                                <Filter className="h-4 w-4" />
                                <span className="pl-2">Filter</span>
                            </button>
                        </div>
                    </div>
                </div>
                <AuditLogFilterPanel
                    isOpen={isFilterOpen}
                    onOpenChange={setIsFilterOpen}
                    currentFilters={filters}
                    onFiltersChange={(updatedFilters) => {
                        setFilters(updatedFilters);
                        setCurrentPage(1);
                    }}
                />
                <div className="mt-4">
                    <AuditLogsTable
                        audits={audits}
                        loading={loading}
                        currentPage={currentPage}
                        totalCount={totalCount}
                        rowsPerPage={pageSize}
                        onPageChange={handlePageChange}
                    />
                </div>
            </div>
        </div>
    );
}
