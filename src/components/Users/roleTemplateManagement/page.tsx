import { useState, useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '@/lib/store';
import Searchbar from '@/components/Search/Search';
import {
    setCurrentPage,
    setPageSize,
    setFilters,
    clearFilters,
    setLoading,
    setError,
    setTemplates,
} from '@/lib/store/slices/tableSlices/User/roleTemplateTableSlice';
import {
    fetchRoleTemplateById,
    fetchRoleTemplates,
    FetchRoleTemplatesParams,
} from '@/data/api/User/roleTemplateTable';
import { RoleAndPermissionTemplate, TemplateById } from '@/types/roleAndPermissionTypes';
import { Filter } from 'lucide-react';
import RoleTemplateFilterPanel, {
    RoleTemplateFilterState,
} from '@/components/Sheet/roleTemplateManagement/roleTemplateFilterPanel';
import RoleTemplatesTable from '@/components/Tables/User/RoleTemplateTable';
import { openModal } from '@/lib/store/slices/modalSlices/User/roleTemplateModalSlice';
import RoleTemplateModal from '@/components/Modal/RoleTemplate/RoleTemplateModal';

function hasActiveFilters(filters: RoleTemplateFilterState): boolean {
    return filters.searchTerm.length > 0;
}
function getActiveFilterDescriptions(filters: RoleTemplateFilterState): string[] {
    const descriptions: string[] = [];

    if (filters.searchTerm.length > 0) {
        descriptions.push(`Search: "${filters.searchTerm}"`);
    }
    return descriptions;
}

export default function RoleTemplateManagement() {
    const dispatch = useDispatch<AppDispatch>();

    const { templates, loading, totalCount, currentPage, pageSize, filters } = useSelector(
        (state: RootState) => state.roleTemplate,
    );

    const [localSearchTerm, setLocalSearchTerm] = useState('');
    const [isFilterOpen, setIsFilterOpen] = useState(false);

    const { tenantId } = useSelector((state: RootState) => state.tenantConfiguration);

    const handleSearchChange = (value: string) => {
        setLocalSearchTerm(value);
        dispatch(
            setFilters({
                ...filters,
                searchTerm: value,
            }),
        );
    };
    const handlePageChange = (newPage: number, newRowsPerPage: number) => {
        if (newRowsPerPage !== pageSize) {
            dispatch(setPageSize(newRowsPerPage));
        } else {
            dispatch(setCurrentPage(newPage));
        }
    };
    const handleFiltersChange = (newFilters: RoleTemplateFilterState) => {
        dispatch(setFilters(newFilters));
    };
    const handleClearAllFilters = () => {
        dispatch(clearFilters());
        setLocalSearchTerm('');
    };
    const loadRoleTemplates = useCallback(async () => {
        dispatch(setLoading(true));
        dispatch(setError(null));

        try {
            const apiParams: FetchRoleTemplatesParams = {
                page: currentPage,
                page_size: pageSize,
                include_permissions: false,
                ...filters,
            };

            if (filters.searchTerm && filters.searchTerm.trim()) {
                apiParams.search = filters.searchTerm.trim();
            }

            const data = await fetchRoleTemplates(apiParams);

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
    }, [currentPage, pageSize, filters, dispatch, tenantId]);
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
            const response = await fetchRoleTemplateById(template.template_id);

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

    useEffect(() => {
        loadRoleTemplates();
    }, [loadRoleTemplates, filters]);

    useEffect(() => {
        setLocalSearchTerm(filters.searchTerm);
    }, [filters.searchTerm]);

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            dispatch(setCurrentPage(1));
        }, 500);
        return () => clearTimeout(timeoutId);
    }, [filters, dispatch]);

    const handleCreateRoleTemplate = () => {
        dispatch(
            openModal({
                mode: 'add',
            }),
        );

        setTimeout(() => {}, 100);
    };

    return (
        <>
            <div className="flex h-screen flex-col px-8 py-2">
                <div className="mt-4 flex-shrink-0 space-y-[20px]">
                    <div className="flex items-center justify-between">
                        <h1 className="text-xl font-semibold text-[#222222]">
                            Role Template Management
                        </h1>
                        <button
                            onClick={handleCreateRoleTemplate}
                            className="h-[40px] cursor-pointer gap-5 rounded-[10px] bg-[#2463eb] px-[20px] text-white hover:bg-[#1d4ed8]"
                        >
                            + Create Role Template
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
                            <RoleTemplatesTable
                                templates={templates}
                                loading={loading}
                                currentPage={currentPage}
                                totalCount={totalCount}
                                rowsPerPage={pageSize}
                                onPageChange={handlePageChange}
                                onEditTemplate={handleEditTemplate}
                                onTemplateDeleted={loadRoleTemplates}
                            />
                        </div>
                    </div>
                </div>
            </div>

            <RoleTemplateFilterPanel
                isOpen={isFilterOpen}
                onOpenChange={setIsFilterOpen}
                currentFilters={filters}
                onFiltersChange={handleFiltersChange}
                availableCreators={[]}
            />

            <RoleTemplateModal />
        </>
    );
}
