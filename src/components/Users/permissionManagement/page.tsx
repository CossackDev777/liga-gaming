'use client';

import { useState, useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Filter } from 'lucide-react';
import { toast } from 'react-toastify';
import { RootState, AppDispatch } from '@/lib/store';
import PermissionTemplatesTable from '@/components/Tables/User/PermissionConfigurationTable';
import PermissionTemplateModal from '@/components/Modal/PermissionConfiguration/permissionConfigurationModal';
import PermissionTemplateFilterPanel, {
    PermissionTemplateFilterState,
} from '@/components/Sheet/permissionManagement/permissionFilterPanel';
import {
    setCurrentPage,
    setPageSize,
    setSearchTerm,
    setFilters,
    clearFilters,
    setLoading,
    setError,
    setTemplates,
} from '@/lib/store/slices/tableSlices/User/permissionConfigurationTableSlice';
import { openModal } from '@/lib/store/slices/modalSlices/User/permissionModalSlice';
import {
    fetchPermissionTemplates,
    fetchAvailablePermissions,
    FetchPermissionTemplatesParams,
    PermissionTemplate,
} from '@/data/api/User/permissionManagementTable';
import PermissionTemplateDetailsPage from './components/permissionDetails';
import Searchbar from '@/components/Search/Search';

interface Permission {
    key: string;
    action: string;
    description: string;
    risk_level: 'LOW' | 'MEDIUM' | 'HIGH';
    dependencies: string[];
    category: string;
}

interface PermissionCategory {
    category: string;
    description: string;
    permissions: Permission[];
}

function convertFiltersToApiParams(
    filters: PermissionTemplateFilterState,
): Partial<FetchPermissionTemplatesParams> {
    const params: Partial<FetchPermissionTemplatesParams> = {};

    if (filters.templateNameSort) {
        params.sort_by = 'template_name';
        params.sort_order = filters.templateNameSort as 'asc' | 'desc';
    } else if (filters.createdTimeSort) {
        params.sort_by = 'created_at';
        params.sort_order = filters.createdTimeSort as 'asc' | 'desc';
    }

    return params;
}

function hasActiveFilters(filters: PermissionTemplateFilterState): boolean {
    return (
        filters.searchTerm.length > 0 ||
        filters.createdFrom !== undefined ||
        filters.createdTo !== undefined ||
        filters.templateNameSort !== null ||
        filters.createdTimeSort !== null
    );
}

function getActiveFilterDescriptions(filters: PermissionTemplateFilterState): string[] {
    const descriptions: string[] = [];

    if (filters.searchTerm.length > 0) {
        descriptions.push(`Search: "${filters.searchTerm}"`);
    }
    if (filters.createdFrom) {
        descriptions.push(`From: ${filters.createdFrom.toLocaleDateString()}`);
    }
    if (filters.createdTo) {
        descriptions.push(`To: ${filters.createdTo.toLocaleDateString()}`);
    }

    if (filters.templateNameSort) {
        descriptions.push(`Name: ${filters.templateNameSort === 'asc' ? 'A-Z' : 'Z-A'}`);
    }
    if (filters.createdTimeSort) {
        descriptions.push(
            `Created: ${filters.createdTimeSort === 'asc' ? 'Oldest first' : 'Newest first'}`,
        );
    }

    return descriptions;
}

export default function PermissionConfigurationPage() {
    const dispatch = useDispatch<AppDispatch>();

    const { templates, loading, error, currentPage, totalCount, pageSize, searchTerm, filters } =
        useSelector((state: RootState) => state.permissionManagement);

    const [localSearchTerm, setLocalSearchTerm] = useState('');
    const [permissionCategories, setPermissionCategories] = useState<PermissionCategory[]>([]);
    const [availablePermissions, setAvailablePermissions] = useState<Permission[]>([]);
    const [activeCategory, setActiveCategory] = useState<string>('');
    const [isFilterOpen, setIsFilterOpen] = useState(false);

    const [showDetailsView, setShowDetailsView] = useState(false);
    const [selectedTemplate, setSelectedTemplate] = useState<PermissionTemplate | null>(null);

    const loadPermissionTemplates = useCallback(async () => {
        dispatch(setLoading(true));
        dispatch(setError(null));

        try {
            const filterParams = convertFiltersToApiParams(filters);

            const apiParams: FetchPermissionTemplatesParams = {
                page: currentPage,
                page_size: pageSize,
                include_permissions: true,
                ...filterParams,
            };

            if (searchTerm && searchTerm.trim()) {
                apiParams.search = searchTerm.trim();
            }

            const data = await fetchPermissionTemplates(apiParams);

            dispatch(
                setTemplates({
                    items: data.items,
                    total_count: data.total_count,
                    page: data.page,
                    page_size: data.page_size,
                    total_pages: data.total_pages,
                }),
            );
        } catch (err) {
            const errorMessage =
                err instanceof Error ? err.message : 'Failed to fetch permission templates';
            dispatch(setError(errorMessage));
            console.error('Error loading permission templates:', err);
        } finally {
            dispatch(setLoading(false));
        }
    }, [currentPage, pageSize, searchTerm, filters, dispatch]);

    useEffect(() => {
        const loadPermissions = async () => {
            try {
                const response = await fetchAvailablePermissions();
                setPermissionCategories(response.categories || []);
                setAvailablePermissions(
                    (response.categories || []).flatMap(
                        (cat: PermissionCategory) => cat.permissions || [],
                    ),
                );

                if (response.categories && response.categories.length > 0) {
                    setActiveCategory(response.categories[0].category);
                }
            } catch (err) {
                console.error('Error loading available permissions:', err);
                toast.error('Failed to load available permissions');
            }
        };

        loadPermissions();
    }, []);

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            if (localSearchTerm !== searchTerm) {
                dispatch(setSearchTerm(localSearchTerm));
            }
        }, 500);

        return () => clearTimeout(timeoutId);
    }, [localSearchTerm, searchTerm, dispatch]);

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            dispatch(setCurrentPage(1));
        }, 500);
        return () => clearTimeout(timeoutId);
    }, [searchTerm, dispatch]);

    useEffect(() => {
        loadPermissionTemplates();
    }, [loadPermissionTemplates]);

    const getRiskLevelColor = (riskLevel: string) => {
        switch (riskLevel) {
            case 'LOW':
                return 'bg-green-100 text-green-800 border-green-200';
            case 'MEDIUM':
                return 'bg-yellow-100 text-yellow-800 border-yellow-200';
            case 'HIGH':
                return 'bg-red-100 text-red-800 border-red-200';
            default:
                return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    const getRepresentativePermission = () => {
        const activePermissionCategory = permissionCategories.find(
            (cat) => cat.category === activeCategory,
        );
        if (!activePermissionCategory || !activePermissionCategory.permissions) return null;

        const sortedPermissions = [...activePermissionCategory.permissions].sort((a, b) => {
            const riskOrder = { HIGH: 3, MEDIUM: 2, LOW: 1 };
            return riskOrder[b.risk_level] - riskOrder[a.risk_level];
        });

        return sortedPermissions[0] || null;
    };

    const handleCreateTemplate = () => {
        dispatch(
            openModal({
                mode: 'add',
            }),
        );

        setTimeout(() => {}, 100);
    };

    const handleEditTemplate = (template: PermissionTemplate) => {
        setSelectedTemplate(template);
        setShowDetailsView(true);
    };

    const handleBackToList = () => {
        setShowDetailsView(false);
        setSelectedTemplate(null);
    };

    const handleTemplateUpdate = () => {
        loadPermissionTemplates();
    };

    const handleTemplateDeleted = () => {
        setShowDetailsView(false);
        setSelectedTemplate(null);
        loadPermissionTemplates();
    };

    const handlePageChange = (newPage: number, newRowsPerPage: number) => {
        if (newRowsPerPage !== pageSize) {
            dispatch(setPageSize(newRowsPerPage));
        } else {
            dispatch(setCurrentPage(newPage));
        }
    };

    const handleTabChange = (category: string) => {
        setActiveCategory(category);
    };

    const handleFiltersChange = (newFilters: PermissionTemplateFilterState) => {
        dispatch(setFilters(newFilters));
    };

    const handleClearAllFilters = () => {
        dispatch(clearFilters());
        setLocalSearchTerm('');
    };

    const handleRetry = () => {
        loadPermissionTemplates();
    };

    if (showDetailsView && selectedTemplate) {
        return (
            <PermissionTemplateDetailsPage
                template={selectedTemplate}
                onBack={handleBackToList}
                onTemplateUpdate={handleTemplateUpdate}
                onTemplateDeleted={handleTemplateDeleted}
            />
        );
    }

    if (error) {
        return (
            <div className="px-8 py-2">
                <div className="rounded-md border border-red-200 bg-red-50 p-4">
                    <h3 className="font-medium text-red-800">Error Loading Permission Templates</h3>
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

    const representativePermission = getRepresentativePermission();

    return (
        <>
            <div className="flex h-screen flex-col px-8 py-2">
                <div className="mt-4 flex-shrink-0 space-y-[20px]">
                    <div className="flex items-center justify-between">
                        <h1 className="text-xl font-semibold text-[#222222]">
                            Permission Configuration
                        </h1>
                        <button
                            onClick={handleCreateTemplate}
                            className="h-[40px] cursor-pointer gap-5 rounded-[10px] bg-[#2463eb] px-[20px] text-white hover:bg-[#1d4ed8]"
                        >
                            + Create Permission
                        </button>
                    </div>

                    {permissionCategories.length > 0 && (
                        <div className="inline-flex gap-1 rounded-lg bg-gray-100 p-1">
                            {permissionCategories.map((category) => (
                                <button
                                    key={category.category}
                                    onClick={() => handleTabChange(category.category)}
                                    className={`flex items-center justify-center rounded-md text-sm font-medium capitalize transition-all ${
                                        activeCategory === category.category
                                            ? 'bg-[#2463eb] text-white shadow-sm'
                                            : 'text-gray-600 hover:bg-white hover:text-gray-800'
                                    }`}
                                    style={{
                                        height: '28px',
                                        padding: '3px 10px',
                                    }}
                                >
                                    <span className="truncate">{category.category}</span>
                                </button>
                            ))}
                        </div>
                    )}

                    {representativePermission && (
                        <div className="flex flex-col gap-[10px]">
                            <div className="flex items-center gap-3">
                                <h3 className="font-mono text-sm font-medium text-gray-900">
                                    {representativePermission.key}
                                </h3>
                                <span
                                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${getRiskLevelColor(
                                        representativePermission.risk_level,
                                    )}`}
                                >
                                    {representativePermission.risk_level}
                                </span>
                            </div>
                            <p className="text-sm text-gray-600">
                                {representativePermission.description}
                            </p>
                        </div>
                    )}

                    <div className="flex items-center justify-between gap-3">
                        <div className="w-full">
                            <Searchbar
                                triggerType="header"
                                color="#ffffff"
                                searchTerm={localSearchTerm}
                                onSearchChange={setLocalSearchTerm}
                                placeholder="Search permission templates..."
                            />
                        </div>
                        <div className="flex gap-2">
                            <button
                                className="flex h-[45px] items-center justify-center gap-[10px] rounded-[10px] border border-[#E0E0E0] bg-[#EEE] px-5 transition-colors hover:bg-gray-200"
                                onClick={() => setIsFilterOpen(true)}
                            >
                                <Filter className="h-4 w-4" />
                                <span>Filter</span>
                            </button>
                        </div>
                    </div>

                    {hasActiveFilters(filters) && (
                        <div className="flex flex-wrap gap-2">
                            <span className="text-sm text-gray-600">Active filters:</span>
                            {getActiveFilterDescriptions(filters).map((description, index) => (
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

                <div className="mt-4 flex-1">
                    <div className="overflow-x-auto">
                        <div className="w-full">
                            <PermissionTemplatesTable
                                templates={templates}
                                availablePermissions={availablePermissions}
                                loading={loading}
                                currentPage={currentPage}
                                totalCount={totalCount}
                                rowsPerPage={pageSize}
                                onPageChange={handlePageChange}
                                onEditTemplate={handleEditTemplate}
                                onTemplateDeleted={loadPermissionTemplates}
                            />
                        </div>
                    </div>
                </div>
            </div>

            <PermissionTemplateFilterPanel
                isOpen={isFilterOpen}
                onOpenChange={setIsFilterOpen}
                currentFilters={filters}
                onFiltersChange={handleFiltersChange}
                availablePermissions={availablePermissions}
                availableCreators={[]}
            />

            <PermissionTemplateModal />
        </>
    );
}
