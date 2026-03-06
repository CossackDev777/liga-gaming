'use client';

import { useState, useEffect, useCallback } from 'react';
import { Filter } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import Searchbar from '@/components/Search/Search';
import {
  fetchNotificationTemplates,
  FetchNotificationTemplatesParams,
} from '@/data/api/User/notificationTemplateApi';
import { RootState, AppDispatch } from '@/lib/store';
import { NotificationTemplate } from '@/data/api/User/notificationTemplateApi';
import NotificationTemplateTable from '@/components/Tables/User/NotificationTemplateManagementTable';
import NotificationTemplateFilterPanel, {
  NotificationTemplateFilterState,
} from '@/components/Sheet/notificationTemplateManagement/notificationFilterPanel';
import { openModal } from '@/lib/store/slices/modalSlices/User/notificationTemplateModalSlice';
import NotificationTemplateModal from '@/components/Modal/NotificationTemplateManagement/notificationTemplateModal';
import {
  setLoading,
  setError,
  setTemplates,
  setPagination,
  setCurrentPage,
  setPageSize,
  setSearchTerm,
  setFilters,
  clearFilters,
} from '@/lib/store/slices/tableSlices/User/notificationTemplateSlice';

function convertFiltersToApiParams(
  filters: NotificationTemplateFilterState,
): Partial<FetchNotificationTemplatesParams> {
  const params: Partial<FetchNotificationTemplatesParams> = {};

  const activeStatuses = Object.entries(filters.status)
    .filter(([, isSelected]) => isSelected)
    .map(([status]) => status === 'active');
  if (activeStatuses.length === 1) {
    params.is_active = activeStatuses[0];
  }

  const activeLanguages = Object.entries(filters.languages)
    .filter(([, isSelected]) => isSelected)
    .map(([language]) => language);
  if (activeLanguages.length === 1) {
    params.language = activeLanguages[0];
  }

  const activeChannels = Object.entries(filters.channels)
    .filter(([, isSelected]) => isSelected)
    .map(([channel]) => channel);
  if (activeChannels.length === 1) {
    params.channel = activeChannels[0] as 'email' | 'sms' | 'push';
  }

  const activeCategories = Object.entries(filters.categories)
    .filter(([, isSelected]) => isSelected)
    .map(([category]) => category);
  if (activeCategories.length === 1) {
    params.category = activeCategories[0] as 'authentication' | 'security' | 'profile' | 'access';
  }

  return params;
}

function hasActiveFilters(filters: NotificationTemplateFilterState): boolean {
  return (
    filters.searchTerm.length > 0 ||
    Object.values(filters.status).some(Boolean) ||
    Object.values(filters.languages).some(Boolean) ||
    Object.values(filters.channels).some(Boolean) ||
    Object.values(filters.categories).some(Boolean) ||
    Object.values(filters.formats).some(Boolean) ||
    filters.createdFrom !== undefined ||
    filters.createdTo !== undefined ||
    filters.statusSort !== null ||
    filters.createdTimeSort !== null
  );
}

function getActiveFilterDescriptions(filters: NotificationTemplateFilterState): string[] {
  const descriptions: string[] = [];

  const activeStatuses = Object.entries(filters.status)
    .filter(([, isSelected]) => isSelected)
    .map(([status]) => status);
  if (activeStatuses.length > 0) {
    descriptions.push(`Status: ${activeStatuses.join(', ')}`);
  }

  const activeLanguages = Object.entries(filters.languages)
    .filter(([, isSelected]) => isSelected)
    .map(([language]) => language.toUpperCase());
  if (activeLanguages.length > 0) {
    descriptions.push(`Language: ${activeLanguages.join(', ')}`);
  }

  const activeChannels = Object.entries(filters.channels)
    .filter(([, isSelected]) => isSelected)
    .map(([channel]) => channel.toUpperCase());
  if (activeChannels.length > 0) {
    descriptions.push(`Channel: ${activeChannels.join(', ')}`);
  }

  const activeCategories = Object.entries(filters.categories)
    .filter(([, isSelected]) => isSelected)
    .map(([category]) => category.charAt(0).toUpperCase() + category.slice(1));
  if (activeCategories.length > 0) {
    descriptions.push(`Category: ${activeCategories.join(', ')}`);
  }

  const activeFormats = Object.entries(filters.formats)
    .filter(([, isSelected]) => isSelected)
    .map(([format]) => format.toUpperCase());
  if (activeFormats.length > 0) {
    descriptions.push(`Format: ${activeFormats.join(', ')}`);
  }

  if (filters.createdFrom) {
    descriptions.push(`Created from: ${filters.createdFrom.toLocaleDateString()}`);
  }
  if (filters.createdTo) {
    descriptions.push(`Created to: ${filters.createdTo.toLocaleDateString()}`);
  }

  if (filters.statusSort) {
    descriptions.push(
      `Status: ${filters.statusSort === 'asc' ? 'Active first' : 'Inactive first'}`,
    );
  }
  if (filters.createdTimeSort) {
    descriptions.push(
      `Created: ${filters.createdTimeSort === 'asc' ? 'Oldest first' : 'Newest first'}`,
    );
  }

  return descriptions;
}

export default function NotificationTemplateManagement() {
  const dispatch = useDispatch<AppDispatch>();
  const { tenantId } = useSelector((state: RootState) => state.tenantConfiguration);
  const { templates, loading, error, currentPage, totalCount, pageSize, searchTerm, filters } =
    useSelector((state: RootState) => state.notificationTemplate);

  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const loadTemplates = useCallback(
    async (
      page = currentPage,
      search = searchTerm,
      currentPageSize = pageSize,
      currentFilters = filters,
    ) => {
      if (!tenantId) {
        dispatch(setError('No tenant ID available'));
        return;
      }

      dispatch(setLoading(true));
      dispatch(setError(null));

      try {
        const filterParams = convertFiltersToApiParams(currentFilters);

        const params: FetchNotificationTemplatesParams = {
          tenantId,
          page,
          page_size: currentPageSize,
          query: search.length >= 3 ? search : undefined,
          ...filterParams,
        };

        const data = await fetchNotificationTemplates(params);

        if (!data || !data.templates) {
          throw new Error('Invalid response format');
        }

        let filteredTemplates = data.templates;
        const originalTotal = data.total_count ?? 0;

        const activeFormats = Object.entries(currentFilters.formats)
          .filter(([, isSelected]) => isSelected)
          .map(([format]) => format);
        if (activeFormats.length > 0) {
          filteredTemplates = filteredTemplates.filter((template: NotificationTemplate) =>
            activeFormats.includes(template.content_format),
          );
        }

        if (currentFilters.createdFrom) {
          const fromTimestamp = Math.floor(currentFilters.createdFrom.getTime() / 1000);
          filteredTemplates = filteredTemplates.filter((template: NotificationTemplate) => {
            const templateCreated =
              template.created_at > 1000000000000
                ? Math.floor(template.created_at / 1000)
                : template.created_at;
            return templateCreated >= fromTimestamp;
          });
        }

        if (currentFilters.createdTo) {
          const endOfDay = new Date(currentFilters.createdTo);
          endOfDay.setHours(23, 59, 59, 999);
          const toTimestamp = Math.floor(endOfDay.getTime() / 1000);
          filteredTemplates = filteredTemplates.filter((template: NotificationTemplate) => {
            const templateCreated =
              template.created_at > 1000000000000
                ? Math.floor(template.created_at / 1000)
                : template.created_at;
            return templateCreated <= toTimestamp;
          });
        }

        const hasClientSideFilters =
          activeFormats.length > 0 ||
          currentFilters.createdFrom !== undefined ||
          currentFilters.createdTo !== undefined;

        dispatch(setTemplates(filteredTemplates));

        if (hasClientSideFilters) {
          const estimatedTotal = Math.max(filteredTemplates.length, originalTotal);
          dispatch(
            setPagination({
              currentPage: data.page ?? page,
              totalPages: Math.ceil(estimatedTotal / currentPageSize),
              totalCount: estimatedTotal,
            }),
          );
        } else {
          dispatch(
            setPagination({
              currentPage: data.page ?? page,
              totalPages: data.total_pages ?? 1,
              totalCount: originalTotal,
            }),
          );
        }
      } catch (err) {
        console.error('Failed to fetch templates:', err);
        dispatch(setError(err instanceof Error ? err.message : 'Failed to fetch templates'));
        dispatch(setTemplates([]));
        dispatch(
          setPagination({
            currentPage: 1,
            totalPages: 1,
            totalCount: 0,
          }),
        );
      } finally {
        dispatch(setLoading(false));
      }
    },
    [tenantId, currentPage, pageSize, searchTerm, filters, dispatch],
  );

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (currentPage !== 1) {
        dispatch(setCurrentPage(1));
      } else {
        loadTemplates(1, searchTerm, pageSize, filters);
      }
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [searchTerm, dispatch, loadTemplates, currentPage, pageSize, filters]);

  useEffect(() => {
    loadTemplates();
  }, [loadTemplates]);

  const handleCreateTemplate = () => {
    if (!tenantId) {
      toast.error('No tenant selected');
      return;
    }

    dispatch(
      openModal({
        mode: 'add',
        tenantId: tenantId,
      }),
    );
  };

  const handleEditTemplate = (template: NotificationTemplate) => {
    if (!tenantId) {
      toast.error('No tenant selected');
      return;
    }

    dispatch(
      openModal({
        mode: 'edit',
        templateData: template,
        templateId: template.template_id,
        tenantId: tenantId,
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

  const handleFiltersChange = (newFilters: NotificationTemplateFilterState) => {
    dispatch(setFilters(newFilters));
  };

  const handleClearAllFilters = () => {
    dispatch(clearFilters());
  };

  const handleSearchChange = (term: string) => {
    dispatch(setSearchTerm(term));
  };

  if (error && !loading) {
    return (
      <div className="px-8 py-2">
        <div className="rounded-md border border-red-200 bg-red-50 p-4">
          <h3 className="font-medium text-red-800">Error Loading Templates</h3>
          <p className="mt-1 text-red-600">{error}</p>
          <button
            onClick={() => loadTemplates(1, searchTerm, pageSize, filters)}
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
          <h1 className="text-xl font-semibold text-[#222222]">Notification Template Management</h1>
          <button
            onClick={handleCreateTemplate}
            disabled={!tenantId}
            className="h-[40px] w-[244px] gap-5 rounded-[10px] bg-[#2463eb] text-white hover:bg-[#1d4ed8] disabled:cursor-not-allowed disabled:bg-gray-400"
          >
            + Add Template
          </button>
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="w-full">
            <Searchbar
              triggerType="header"
              color="#ffffff"
              searchTerm={searchTerm}
              onSearchChange={handleSearchChange}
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

        {hasActiveFilters(filters) && (
          <div className="flex flex-wrap gap-2">
            <span className="text-sm text-gray-600">Active filters:</span>
            {getActiveFilterDescriptions(filters).map((description, index) => (
              <span key={index} className="rounded bg-blue-100 px-2 py-1 text-xs text-blue-800">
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
            <NotificationTemplateTable
              tenantId={tenantId}
              templates={templates}
              loading={loading}
              currentPage={currentPage}
              totalCount={totalCount}
              rowsPerPage={pageSize}
              onPageChange={handlePageChange}
              onEditTemplate={handleEditTemplate}
            />
          </div>
        </div>
      </div>

      <NotificationTemplateFilterPanel
        isOpen={isFilterOpen}
        onOpenChange={setIsFilterOpen}
        currentFilters={filters}
        onFiltersChange={handleFiltersChange}
      />

      <NotificationTemplateModal />
    </div>
  );
}
