'use client';

import { useState, useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Filter } from 'lucide-react';
import { RootState, AppDispatch } from '@/lib/store';
import PermissionTemplatesTable from '@/components/Tables/User/PermissionTemplateTable';
import PermissionTemplateModal from '@/components/Modal/PermissionTemplate/permissionTemplateModal';
import PermissionTemplateFilterPanel, {
    PermissionTemplateFilterState,
} from '@/components/Sheet/permissionTemplate/permissionFilterPanel';
import {
    setCurrentPage,
    setPageSize,
    setFilters,
    clearFilters,
    setLoading,
    setError,
    setTemplates,
} from '@/lib/store/slices/tableSlices/User/permissionTemplateTableSlice';
import { openModal } from '@/lib/store/slices/modalSlices/User/permissionTemplateModalSlice';
import {
    fetchPermissionTemplateById,
    fetchPermissionTemplates,
    FetchPermissionTemplatesParams,
} from '@/data/api/User/permissionTemplateTable';
import Searchbar from '@/components/Search/Search';
import { TemplateById, RoleAndPermissionTemplate } from '@/types/roleAndPermissionTypes';

function hasActiveFilters(filters: PermissionTemplateFilterState): boolean {
    return filters.searchTerm.length > 0;
}

function getActiveFilterDescriptions(filters: PermissionTemplateFilterState): string[] {
    const descriptions: string[] = [];

    if (filters.searchTerm.length > 0) {
        descriptions.push(`Search: "${filters.searchTerm}"`);
    }
    return descriptions;
}

export default function PermissionTemplatePage() {
    const dispatch = useDispatch<AppDispatch>();

    const { templates, loading, error, currentPage, totalCount, pageSize, filters } = useSelector(
        (state: RootState) => state.permissionTemplate,
    );

    const [localSearchTerm, setLocalSearchTerm] = useState('');
    const [isFilterOpen, setIsFilterOpen] = useState(false);

    useEffect(() => {
        setLocalSearchTerm(filters.searchTerm);
    }, [filters.searchTerm]);

    const loadPermissionTemplates = useCallback(async () => {
        dispatch(setLoading(true));
        dispatch(setError(null));

        try {
            const apiParams: FetchPermissionTemplatesParams = {
                page: currentPage,
                page_size: pageSize,
                include_permissions: false,
                ...filters,
            };

            if (filters.searchTerm && filters.searchTerm.trim()) {
                apiParams.search = filters.searchTerm.trim();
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
    }, [currentPage, pageSize, filters, dispatch]);

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            dispatch(setCurrentPage(1));
        }, 500);
        return () => clearTimeout(timeoutId);
    }, [filters, dispatch]);

    useEffect(() => {
        loadPermissionTemplates();
    }, [loadPermissionTemplates, filters]);

    const handleCreateTemplate = () => {
        dispatch(
            openModal({
                mode: 'add',
            }),
        );

        setTimeout(() => {}, 100);
    };

    const convertToPermissionTemplate = (data: TemplateById): RoleAndPermissionTemplate => {
        const permissions: string[] = [];
        const features: Record<string, boolean> = {};

        data.categories?.forEach((cat) => {
            cat.features.forEach((feature) => {
                feature.permission_keys.forEach((key) => {
                    const [, action] = key.split(':');
                    permissions.push(`${feature.feature_code}:${action}`);
                });
                features[feature.feature_id] = feature.is_allowed;
            });
        });

        return {
            template_id: data.template_id,
            template_name: data.template_name,
            description: data.description,
            permissions,
            features,
            created_at: data.created_at,
            created_by: data.created_by,
            updated_at: data.updated_at,
            updated_by: data.updated_by,
        };
    };

    const handleEditTemplate = async (template: RoleAndPermissionTemplate) => {
        try {
            const response = await fetchPermissionTemplateById(template.template_id);

            if (!response) {
                console.error('No response received');
                return;
            }

            const templateData = convertToPermissionTemplate(response);

            dispatch(
                openModal({
                    mode: 'edit',
                    templateData,
                }),
            );
        } catch (err) {
            console.error('Failed to load template:', err);
        } finally {
            setTimeout(() => {}, 100);
        }
    };

    const handlePageChange = (newPage: number, newRowsPerPage: number) => {
        if (newRowsPerPage !== pageSize) {
            dispatch(setPageSize(newRowsPerPage));
        } else {
            dispatch(setCurrentPage(newPage));
        }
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

    const handleSearchChange = (value: string) => {
        setLocalSearchTerm(value);
        dispatch(
            setFilters({
                ...filters,
                searchTerm: value,
            }),
        );
    };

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

    return (
        <>
            <div className="flex h-screen flex-col px-8 py-2">
                <div className="mt-4 flex-shrink-0 space-y-[20px]">
                    <div className="flex items-center justify-between">
                        <h1 className="text-xl font-semibold text-[#222222]">
                            Tenant Permission (Root)
                        </h1>
                        <button
                            onClick={handleCreateTemplate}
                            className="h-[40px] cursor-pointer gap-5 rounded-[10px] bg-[#2463eb] px-[20px] text-white hover:bg-[#1d4ed8]"
                        >
                            + Create Permission
                        </button>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                        <div className="w-full">
                            <Searchbar
                                triggerType="header"
                                color="#ffffff"
                                searchTerm={localSearchTerm}
                                onSearchChange={handleSearchChange}
                                placeholder="Search tenants..."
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
                availableCreators={[]}
            />

            <PermissionTemplateModal />
        </>
    );
}
