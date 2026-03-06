import { FC, useCallback, useEffect, useState } from 'react';
import { Filter } from 'lucide-react';
import { useSelector } from 'react-redux';

import {
    Blacklist,
    BlacklistEntry,
    GetBlacklistsResponse,
    BlacklistFilterState,
} from '@/types/blacklistManagementTypes';
import { RootState } from '@/lib/store';
import { Button } from '@/components/ui/button';
import Searchbar from '@/components/Search/Search';
import { useDebounce } from '@/hooks/useDebounce';
import { INITIAL_LIMIT, INITIAL_PAGE } from '@/utils/constants';
import { getBlacklists, deleteBlacklist } from '@/data/api/Blacklist/blacklistApi';
import BlacklistFilterPanel, {
    defaultBlacklistFilterState,
} from '@/components/Sheet/blacklistManagement/blacklistFilterPanel';
import BlacklistManagementTable from '@/components/Tables/Blacklist/BlacklistManagementTable';

const blacklistsApiAdapter = (blacklist: BlacklistEntry): Blacklist => {
    const {
        blacklist_entry_id: blacklistId,
        tenant_id: tenantId,
        ip_address: ipAddress,
        device_id: deviceId,
        browser_fingerprint: browserFingerprint,
        phone_number: phoneNumber,
        email_address: emailAddress,
        bank_account_name: bankAccountName,
        bank_account_number: bankAccountNumber,
        action_restrictions: actionRestrictions,
        remarks,
        created,
        created_at: createdAt,
        updated_at: updatedAt,
    } = blacklist;

    return {
        blacklistId,
        tenantId,
        ipAddress,
        deviceId,
        browserFingerprint,
        phoneNumber,
        emailAddress,
        bankAccountName,
        bankAccountNumber,
        actionRestrictions,
        remarks,
        operator: created.user_name,
        createdAt,
        updatedAt,
    };
};

const BlacklistTableView: FC<{
    onCreateNew: () => void;
    onEdit: (blacklist: Blacklist) => void;
}> = ({ onCreateNew, onEdit }) => {
    const { tenantId } = useSelector((state: RootState) => state.tenantConfiguration);

    const [searchTerm, setSearchTerm] = useState<string>('');
    const [isFilterOpen, setIsFilterOpen] = useState<boolean>(false);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [blacklists, setBlacklists] = useState<Blacklist[]>([]);
    const [pageSize, setPageSize] = useState<number>(INITIAL_LIMIT);
    const [currentPage, setCurrentPage] = useState<number>(INITIAL_PAGE);
    const [totalCount, setTotalCount] = useState<number | undefined>();
    const [filters, setFilters] = useState<BlacklistFilterState>(defaultBlacklistFilterState);

    const debouncedSearchValue = useDebounce(
        (e: string) => setFilters((prev: BlacklistFilterState) => ({ ...prev, searchTerm: e })),
        400,
    );

    const loadBlacklists = async ({
        currentPage,
        pageSize,
        filters,
    }: {
        currentPage: number;
        pageSize: number;
        filters: BlacklistFilterState;
    }) => {
        if (!tenantId) return;

        setIsLoading(true);

        try {
            const res: GetBlacklistsResponse = await getBlacklists({
                page: currentPage,
                page_size: pageSize,
                search_term: filters.searchTerm,
            });

            setTotalCount(res.total_count);
            setBlacklists(res.data.map(blacklistsApiAdapter));
        } catch (e) {
            console.log(e);
        }
        setIsLoading(false);
    };

    useEffect(() => {
        loadBlacklists({ currentPage, pageSize, filters });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [currentPage, pageSize, filters]);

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

    const handleSearchTermChange = (e: string) => {
        debouncedSearchValue(e);
        setSearchTerm(e);
    };

    const handleFilterChange = useCallback((updatedFilters: BlacklistFilterState) => {
        setFilters(updatedFilters);
    }, []);

    const handleDelete = async (blacklistId: string) => {
        try {
            await deleteBlacklist(blacklistId);
            await loadBlacklists({ currentPage, pageSize, filters });
        } catch (e) {
            console.error(e);
        }
    };

    return (
        <div className="px-8 py-2">
            <div className="mt-4">
                <div className="flex items-center justify-between">
                    <h1 className="text-xl font-semibold text-[#222222]">Blacklist Management</h1>
                    <Button
                        onClick={onCreateNew}
                        className="h-[40px] w-[244px] cursor-pointer gap-5 rounded-[10px] bg-[#2463eb] text-white hover:bg-[#1d4ed8]"
                    >
                        + New Blacklist
                    </Button>
                </div>
            </div>
            <div className="mt-4">
                <div className="flex items-center justify-between gap-3">
                    <div className="w-full">
                        <Searchbar
                            triggerType="header"
                            color="#ffffff"
                            searchTerm={searchTerm}
                            onSearchChange={handleSearchTermChange}
                        />
                    </div>
                    <Button
                        className="flex h-[45px] items-center justify-center gap-[10px] rounded-[10px] border border-[#E0E0E0] bg-[#EEE] px-5 transition-colors hover:bg-gray-200"
                        onClick={() => setIsFilterOpen(true)}
                    >
                        <Filter className="h-4 w-4" />
                        <span className="pl-2">Filter</span>
                    </Button>
                </div>
            </div>
            <div className="relative mt-4">
                <div className="absolute inset-x-0 top-0 overflow-x-auto overflow-y-visible rounded-xl">
                    <div className="w-full">
                        <BlacklistManagementTable
                            blacklists={blacklists}
                            isLoading={isLoading}
                            onPageChange={handlePageChange}
                            currentPage={currentPage}
                            totalCount={totalCount}
                            rowsPerPage={pageSize}
                            onEdit={onEdit}
                            onDelete={handleDelete}
                        />
                        <BlacklistFilterPanel
                            isOpen={isFilterOpen}
                            setIsOpen={setIsFilterOpen}
                            currentFilters={filters}
                            onFiltersChange={handleFilterChange}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BlacklistTableView;
