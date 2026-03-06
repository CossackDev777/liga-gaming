'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Filter } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import Searchbar from '@/components/Search/Search';
import UserModal from '@/components/Modal/UserManagement/userModal';
import UserSettingsPage from '@/components/Users/userManagement/components/UserSettingsPage';
import { openModal } from '@/lib/store/slices/modalSlices/User/userModalSlice';
import {
    setLoading,
    setError,
    setUsers,
    updateUser,
} from '@/lib/store/slices/tableSlices/User/userManagementTableSlice';
import { RootState, AppDispatch } from '@/lib/store';
import {
    fetchUserById,
    fetchUsers,
    updateUser as updateUserAPI,
} from '@/data/api/User/userManagementTable';
import { User } from '@/data/mock/User/userTableData';
import UserFilterPanel, {
    UserFilterState,
    defaultUserFilterState,
} from '@/components/Sheet/userManagement/userFilterPanel';
import UserManagementTable from '@/components/Tables/User/UserManagementTable';

export default function UserManagementPage() {
    const dispatch = useDispatch<AppDispatch>();

    const { users, loading, error } = useSelector((state: RootState) => state.userTable);

    const [searchTerm, setSearchTerm] = useState('');
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [filters, setLocalFilters] = useState<UserFilterState>(defaultUserFilterState);
    const [showUserSettings, setShowUserSettings] = useState(false);
    const [selectedUserForSettings, setSelectedUserForSettings] = useState<User | null>(null);

    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [totalCount, setTotalCount] = useState(0);
    const [, setTotalPages] = useState(1);

    const loadingRef = useRef(false);

    const filterParams = useMemo(() => {
        const apiFilters: Record<string, string> = {};

        if (searchTerm.trim()) {
            apiFilters.search = searchTerm.trim();
        }

        const selectedStatuses = Object.entries(filters.accountStatus)
            .filter(([, checked]) => checked)
            .map(([status]) => status.toUpperCase());
        if (selectedStatuses.length > 0) {
            apiFilters.status = selectedStatuses.join(',');
        }

        const selectedRisks = Object.entries(filters.riskLevel)
            .filter(([, checked]) => checked)
            .map(([level]) => level.toUpperCase());
        if (selectedRisks.length > 0) {
            apiFilters.riskLevel = selectedRisks.join(',');
        }

        const selectedReferral = Object.entries(filters.referral)
            .filter(([, checked]) => checked)
            .map(([r]) => (r === 'referred' ? 'true' : 'false'));
        if (selectedReferral.length === 1) {
            apiFilters.referred = selectedReferral[0];
        }

        const selectedCurrencies = Object.entries(filters.currencies)
            .filter(([, checked]) => checked)
            .map(([currency]) => currency.toUpperCase());
        if (selectedCurrencies.length > 0) {
            apiFilters.currency = selectedCurrencies.join(',');
        }

        if (filters.registrationDate) {
            const timestamp = Math.floor(filters.registrationDate.getTime() / 1000);
            apiFilters.registrationTimeFrom = timestamp.toString();
        }

        if (filters.lastLoginDate) {
            const timestamp = Math.floor(filters.lastLoginDate.getTime() / 1000);
            apiFilters.lastLoginTimeFrom = timestamp.toString();
        }

        if (filters.usernameSort) {
            apiFilters.sort = 'username';
            apiFilters.order = filters.usernameSort;
        }

        return apiFilters;
    }, [searchTerm, filters]);

    const loadUsers = useCallback(
        async (page: number, pageSize: number, apiFilters: Record<string, string>) => {
            loadingRef.current = true;
            dispatch(setLoading(true));
            dispatch(setError(null));

            try {
                const response = await fetchUsers({
                    page,
                    pageSize,
                    ...apiFilters,
                });

                dispatch(setUsers(response.users));
                setTotalCount(response.total_count);
                setTotalPages(response.total_pages);
            } catch (err) {
                const errorMessage = err instanceof Error ? err.message : 'Failed to fetch users';
                console.error('Error loading users:', err);
                dispatch(setError(errorMessage));
            } finally {
                dispatch(setLoading(false));
                loadingRef.current = false;
            }
        },
        [dispatch],
    );

    useEffect(() => {
        loadUsers(currentPage, rowsPerPage, filterParams);
    }, [currentPage, rowsPerPage, filterParams, loadUsers]);

    useEffect(() => {
        if (currentPage !== 1) {
            setCurrentPage(1);
        }
    }, [searchTerm, filters, currentPage]);

    const handleUserUpdate = async (userId: string, updates: Partial<User>) => {
        try {
            const updatedUser = await updateUserAPI(userId, updates);
            dispatch(updateUser(updatedUser));
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to update user';
            console.error('Error updating user:', err);
            dispatch(setError(errorMessage));
        }
    };

    const handleUserSettings = async (user: User) => {
        const fetchedUser = await fetchUserById(user.user_id);
        setSelectedUserForSettings(fetchedUser);
        setShowUserSettings(true);
    };

    const handleBackFromSettings = () => {
        setShowUserSettings(false);
        setSelectedUserForSettings(null);
    };

    const handlePageChange = (newPage: number, newPageSize: number) => {
        if (newPageSize !== rowsPerPage) {
            setRowsPerPage(newPageSize);
            setCurrentPage(1);
        } else {
            setCurrentPage(newPage);
        }
    };

    const handleCreateUser = () => {
        dispatch(
            openModal({
                mode: 'add',
            }),
        );
    };

    const handleEditUser = (user: User) => {
        dispatch(
            openModal({
                mode: 'edit',
                userData: user,
                userId: user.user_id,
            }),
        );
    };

    const handleRefresh = useCallback(() => {
        loadUsers(currentPage, rowsPerPage, filterParams);
    }, [currentPage, rowsPerPage, filterParams, loadUsers]);

    if (showUserSettings && selectedUserForSettings) {
        return (
            <div className="w-full px-8 py-4">
                <UserSettingsPage
                    user={selectedUserForSettings}
                    onBack={handleBackFromSettings}
                    onUserUpdate={handleUserUpdate}
                />
            </div>
        );
    }

    if (error) {
        return (
            <div className="px-8 py-2">
                <div className="rounded-md border border-red-200 bg-red-50 p-4">
                    <h3 className="font-medium text-red-800">Error Loading Users</h3>
                    <p className="mt-1 text-red-600">{error}</p>
                    <button
                        onClick={handleRefresh}
                        className="mt-2 rounded bg-red-600 px-4 py-2 text-white hover:bg-red-700"
                    >
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="px-8 py-2">
            <div className="mt-4">
                <div className="flex items-center justify-between">
                    <h1 className="text-xl font-semibold text-[#222222]">User Management</h1>
                    <button
                        onClick={handleCreateUser}
                        className="h-[40px] w-[244px] cursor-pointer gap-5 rounded-[10px] bg-[#2463eb] text-white hover:bg-[#1d4ed8]"
                    >
                        + Add User
                    </button>
                </div>
            </div>
            <div className="mt-4">
                <div className="flex items-center justify-between gap-3">
                    <div className="w-full">
                        <Searchbar
                            triggerType="header"
                            color="#ffffff"
                            searchTerm={searchTerm}
                            onSearchChange={setSearchTerm}
                        />
                    </div>
                    <button
                        className="flex h-[45px] items-center justify-center gap-[10px] rounded-[10px] border border-[#E0E0E0] bg-[#EEE] px-5 transition-colors hover:bg-gray-200"
                        onClick={() => setIsFilterOpen(true)}
                    >
                        <Filter className="h-4 w-4" />
                        <span className="pl-2">Filter</span>
                    </button>
                </div>
            </div>
            <div className="relative mt-4">
                <div className="absolute inset-x-0 top-0 overflow-x-auto overflow-y-visible rounded-xl">
                    <div className="w-full">
                        <UserManagementTable
                            users={users}
                            loading={loading}
                            onUserUpdate={handleUserUpdate}
                            onUserSettings={handleUserSettings}
                            onUserEdit={handleEditUser}
                            currentPage={currentPage}
                            totalCount={totalCount}
                            rowsPerPage={rowsPerPage}
                            onPageChange={handlePageChange}
                        />
                    </div>
                </div>
            </div>

            <UserModal onUserCreated={handleRefresh} onUserUpdated={handleRefresh} />

            <UserFilterPanel
                isOpen={isFilterOpen}
                onOpenChange={setIsFilterOpen}
                currentFilters={filters}
                onFiltersChange={(updatedFilters) => {
                    setLocalFilters(updatedFilters);
                }}
            />
        </div>
    );
}
