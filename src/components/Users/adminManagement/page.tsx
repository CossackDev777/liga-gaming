'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { Filter } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import Searchbar from '@/components/Search/Search';
import AdminManagementTable from '@/components/Tables/User/AdminManagementTable';
import AdminModal from '@/components/Modal/AdminManagement/adminModal';
import AdminSettingsPage from './components/AdminSettingsPage';
import { openModal } from '@/lib/store/slices/modalSlices/User/adminModalSlice';
import {
    setFilters,
    setCurrentPage,
    setRowsPerPage,
    setLoading,
    setError,
    setAdmins,
} from '@/lib/store/slices/tableSlices/User/adminManagementTableSlice';
import { RootState, AppDispatch } from '@/lib/store';
import { fetchAdmins, FetchAdminsParams } from '@/data/api/User/adminManagementTable';
import { Admin } from '@/data/mock/User/adminTableData';
import AdminFilterPanel, {
    AdminFilterState,
    defaultAdminFilterState,
} from '@/components/Sheet/adminManagement/adminFilterPanel';
import { ApiError } from '@/lib/api-utils';
import { redirect } from 'next/navigation';
import { toast } from 'react-toastify';
import { useTranslations } from 'next-intl';

export default function AdminManagementPage() {
    const hasShownPermissionToastRef = useRef(false);
    const dispatch = useDispatch<AppDispatch>();
    const t = useTranslations('toast');

    const {
        admins,
        loading,
        error,
        currentPage,
        totalCount,
        rowsPerPage: pageSize,
        filters: reduxFilters,
    } = useSelector((state: RootState) => state.adminTable);

    const [searchTerm, setSearchTerm] = useState('');
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [filters, setLocalFilters] = useState<AdminFilterState>(defaultAdminFilterState);
    const [showAdminSettings, setShowAdminSettings] = useState(false);
    const [selectedAdminForSettings, setSelectedAdminForSettings] = useState<Admin | null>(null);

    const loadAdmins = useCallback(async () => {
        dispatch(setLoading(true));
        dispatch(setError(null));

        try {
            const apiParams: FetchAdminsParams = {
                page: currentPage,
                page_size: pageSize,
            };

            if (reduxFilters.search) {
                apiParams.search = reduxFilters.search;
            }
            if (reduxFilters.status) {
                apiParams.status = reduxFilters.status;
            }
            if (reduxFilters.permissionTemplate) {
                apiParams.permission_template_id = reduxFilters.permissionTemplate;
            }
            if (reduxFilters.createdFrom) {
                apiParams.created_from = parseInt(reduxFilters.createdFrom);
            }
            if (reduxFilters.createdTo) {
                apiParams.created_to = parseInt(reduxFilters.createdTo);
            }
            if (reduxFilters.lastActiveFrom) {
                apiParams.last_active_from = parseInt(reduxFilters.lastActiveFrom);
            }
            if (reduxFilters.sortBy) {
                apiParams.sort_by = reduxFilters.sortBy;
            }
            if (reduxFilters.sortOrder) {
                apiParams.sort_order = reduxFilters.sortOrder as 'asc' | 'desc';
            }

            const data = await fetchAdmins(apiParams);

            dispatch(
                setAdmins({
                    items: data.items,
                    total_count: data.total_count,
                    page: data.page,
                    page_size: data.page_size,
                    total_pages: data.total_pages,
                }),
            );
        } catch (err) {
            if (err instanceof ApiError && err.statusCode === 403) {
                if (!hasShownPermissionToastRef.current) {
                    hasShownPermissionToastRef.current = true;
                    toast.error(t('inSufficientPermission'));
                }
                redirect('/en/users/userManagement');
            }
            if (err instanceof ApiError && err.statusCode === 401) {
                if (!hasShownPermissionToastRef.current) {
                    hasShownPermissionToastRef.current = true;
                    toast.error(t('loginRequired'));
                }
                return;
            }
            const errorMessage = err instanceof Error ? err.message : 'Failed to fetch admins';
            dispatch(setError(errorMessage));
            console.error('Error loading admins:', err);
        } finally {
            dispatch(setLoading(false));
        }
    }, [currentPage, pageSize, reduxFilters, dispatch]);

    useEffect(() => {
        const reduxFilterParams: Record<string, string> = {};

        if (searchTerm.trim()) {
            reduxFilterParams.search = searchTerm.trim();
        }

        const selectedStatuses = Object.entries(filters.status)
            .filter(([, checked]) => checked)
            .map(([status]) => status.toUpperCase());
        if (selectedStatuses.length === 1) {
            reduxFilterParams.status = selectedStatuses[0];
        } else if (selectedStatuses.length > 1) {
        }

        const selectedTemplates = Object.entries(filters.permissionTemplates)
            .filter(([, checked]) => checked)
            .map(([templateId]) => templateId);
        if (selectedTemplates.length === 1) {
            reduxFilterParams.permissionTemplate = selectedTemplates[0];
        } else if (selectedTemplates.length > 1) {
        }

        if (filters.createdFrom) {
            const timestamp = Math.floor(filters.createdFrom.getTime() / 1000);
            reduxFilterParams.createdFrom = timestamp.toString();
        }

        if (filters.createdTo) {
            const endOfDay = new Date(filters.createdTo);
            endOfDay.setHours(23, 59, 59, 999);
            const timestamp = Math.floor(endOfDay.getTime() / 1000);
            reduxFilterParams.createdTo = timestamp.toString();
        }

        if (filters.lastActiveFrom) {
            const timestamp = Math.floor(filters.lastActiveFrom.getTime() / 1000);
            reduxFilterParams.lastActiveFrom = timestamp.toString();
        }

        if (filters.usernameSort) {
            reduxFilterParams.sortBy = 'username';
            reduxFilterParams.sortOrder = filters.usernameSort;
        } else if (filters.nicknameSort) {
            reduxFilterParams.sortBy = 'nickname';
            reduxFilterParams.sortOrder = filters.nicknameSort;
        } else if (filters.createdAtSort) {
            reduxFilterParams.sortBy = 'created_at';
            reduxFilterParams.sortOrder = filters.createdAtSort;
        } else if (filters.lastActiveSort) {
            reduxFilterParams.sortBy = 'last_active_at';
            reduxFilterParams.sortOrder = filters.lastActiveSort;
        }

        dispatch(setFilters(reduxFilterParams));
    }, [searchTerm, filters, dispatch]);

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            dispatch(setCurrentPage(1));
        }, 500);
        return () => clearTimeout(timeoutId);
    }, [searchTerm, dispatch]);

    useEffect(() => {
        loadAdmins();
    }, [loadAdmins]);

    const handleAdminUpdate = async () => {
        loadAdmins();
    };

    const handleViewAdminDetails = (admin: Admin) => {
        setSelectedAdminForSettings(admin);
        setShowAdminSettings(true);
    };

    const handleBackFromSettings = () => {
        setShowAdminSettings(false);
        setSelectedAdminForSettings(null);
        loadAdmins();
    };

    const handlePageChange = (newPage: number, newPageSize: number) => {
        if (newPageSize !== pageSize) {
            dispatch(setRowsPerPage(newPageSize));
            dispatch(setCurrentPage(1));
        } else {
            dispatch(setCurrentPage(newPage));
        }
    };

    const handleCreateAdmin = () => {
        dispatch(
            openModal({
                mode: 'add',
            }),
        );
    };

    const handleEditAdmin = (admin: Admin) => {
        dispatch(
            openModal({
                mode: 'edit',
                adminData: admin,
                adminId: admin.admin_id,
            }),
        );
    };

    const hasActiveFilters = () => {
        return (
            searchTerm.length > 0 ||
            Object.values(filters.status).some(Boolean) ||
            Object.values(filters.permissionTemplates).some(Boolean) ||
            filters.createdFrom !== undefined ||
            filters.createdTo !== undefined ||
            filters.lastActiveFrom !== undefined ||
            filters.usernameSort !== null ||
            filters.nicknameSort !== null ||
            filters.createdAtSort !== null ||
            filters.lastActiveSort !== null
        );
    };

    const getActiveFilterDescriptions = (): string[] => {
        const descriptions: string[] = [];

        const activeStatuses = Object.entries(filters.status)
            .filter(([, isSelected]) => isSelected)
            .map(([status]) => status);
        if (activeStatuses.length > 0) {
            descriptions.push(`Status: ${activeStatuses.join(', ')}`);
        }

        const activeTemplates = Object.entries(filters.permissionTemplates).filter(
            ([, isSelected]) => isSelected,
        );
        if (activeTemplates.length > 0) {
            const templateNames = activeTemplates.map(([templateId]) => {
                const templateMap: Record<string, string> = {
                    'template-550e8400-e29b-41d4': 'Finance Admin',
                    'template-660e8400-e29b-41d4': 'Support Admin',
                    'template-770e8400-e29b-41d4': 'Marketing Admin',
                    'template-880e8400-e29b-41d4': 'Operations Admin',
                };
                return templateMap[templateId] || templateId;
            });
            descriptions.push(`Template: ${templateNames.join(', ')}`);
        }

        if (filters.createdFrom) {
            descriptions.push(`Created from: ${filters.createdFrom.toLocaleDateString()}`);
        }
        if (filters.createdTo) {
            descriptions.push(`Created to: ${filters.createdTo.toLocaleDateString()}`);
        }
        if (filters.lastActiveFrom) {
            descriptions.push(`Last active from: ${filters.lastActiveFrom.toLocaleDateString()}`);
        }

        if (filters.usernameSort) {
            descriptions.push(`Username: ${filters.usernameSort === 'asc' ? 'A-Z' : 'Z-A'}`);
        }
        if (filters.nicknameSort) {
            descriptions.push(`Nickname: ${filters.nicknameSort === 'asc' ? 'A-Z' : 'Z-A'}`);
        }
        if (filters.createdAtSort) {
            descriptions.push(
                `Created: ${filters.createdAtSort === 'asc' ? 'Oldest First' : 'Newest First'}`,
            );
        }
        if (filters.lastActiveSort) {
            descriptions.push(
                `Last Active: ${filters.lastActiveSort === 'asc' ? 'Oldest First' : 'Most Recent First'}`,
            );
        }

        return descriptions;
    };

    const handleClearAllFilters = () => {
        setLocalFilters(defaultAdminFilterState);
        setSearchTerm('');
        dispatch(setCurrentPage(1));
    };

    const handleFiltersChange = (newFilters: AdminFilterState) => {
        setSearchTerm(newFilters.searchTerm);

        const { ...filtersWithoutSearch } = newFilters;

        const filterStateWithoutSearch: AdminFilterState = {
            ...filtersWithoutSearch,
            searchTerm: '',
        };

        setLocalFilters(filterStateWithoutSearch);
        dispatch(setCurrentPage(1));
    };

    const handleRetry = () => {
        loadAdmins();
    };

    if (showAdminSettings && selectedAdminForSettings) {
        return (
            <div className="h-screen w-full px-8 py-4">
                <AdminSettingsPage
                    admin={selectedAdminForSettings}
                    onBack={handleBackFromSettings}
                    onAdminUpdate={handleAdminUpdate}
                    onAdminDeleted={() => {
                        setShowAdminSettings(false);
                        setSelectedAdminForSettings(null);
                        loadAdmins();
                    }}
                />
            </div>
        );
    }

    if (error) {
        return (
            <div className="px-8 py-2">
                <div className="rounded-md border border-red-200 bg-red-50 p-4">
                    <h3 className="font-medium text-red-800">Error Loading Admins</h3>
                    <p className="mt-1 text-red-600">{error}</p>
                    <button
                        onClick={handleRetry}
                        className="mt-2 rounded bg-red-600 px-4 py-2 text-white hover:bg-red-700"
                    >
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="flex h-screen flex-col px-8 py-2">
            <div className="mt-4 flex-shrink-0 space-y-4">
                <div className="flex items-center justify-between">
                    <h1 className="text-xl font-semibold text-[#222222]">Admin Management</h1>
                    <button
                        onClick={handleCreateAdmin}
                        className="h-[40px] w-[244px] cursor-pointer gap-5 rounded-[10px] bg-[#2463eb] text-white hover:bg-[#1d4ed8]"
                    >
                        + Add Admin
                    </button>
                </div>

                <div className="flex items-center justify-between gap-3">
                    <div className="w-full">
                        <Searchbar
                            triggerType="header"
                            color="#ffffff"
                            searchTerm={searchTerm}
                            onSearchChange={setSearchTerm}
                        />
                    </div>
                    <div className="flex gap-2">
                        <button
                            className="flex h-[45px] items-center justify-center gap-[10px] rounded-[10px] border border-[#E0E0E0] bg-[#EEE] px-5 transition-colors hover:bg-gray-200"
                            onClick={() => setIsFilterOpen(true)}
                        >
                            <Filter className="h-4 w-4" />
                            <span className="pl-2">Filter</span>
                        </button>
                    </div>
                </div>

                {hasActiveFilters() && (
                    <div className="flex flex-wrap gap-2">
                        <span className="text-sm text-gray-600">Active filters:</span>
                        {getActiveFilterDescriptions().map((description, index) => (
                            <span
                                key={index}
                                className="rounded bg-blue-100 px-2 py-1 text-xs text-blue-800"
                            >
                                {description}
                            </span>
                        ))}
                        <button
                            onClick={handleClearAllFilters}
                            className="rounded bg-gray-100 px-2 py-1 text-xs text-gray-600 hover:bg-gray-200"
                        >
                            Clear all
                        </button>
                    </div>
                )}
            </div>

            <div className="relative mt-4">
                <div className="absolute inset-x-0 top-0 overflow-x-auto overflow-y-visible rounded-xl">
                    <div className="w-full">
                        <AdminManagementTable
                            admins={admins}
                            loading={loading}
                            currentPage={currentPage}
                            totalCount={totalCount}
                            rowsPerPage={pageSize}
                            onPageChange={handlePageChange}
                            onEditAdmin={handleEditAdmin}
                            onViewAdmin={handleViewAdminDetails}
                            onAdminDeleted={loadAdmins}
                        />
                    </div>
                </div>
            </div>

            <AdminFilterPanel
                isOpen={isFilterOpen}
                onOpenChange={setIsFilterOpen}
                currentFilters={{ ...filters, searchTerm }}
                onFiltersChange={handleFiltersChange}
            />

            <AdminModal />
        </div>
    );
}
