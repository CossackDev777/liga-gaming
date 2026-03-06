'use client';

import { useState, useEffect, useCallback } from 'react';
import { Filter } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import Searchbar from '@/components/Search/Search';
import {
    fetchNotificationTemplates,
    deleteNotificationTemplate,
} from '@/data/api/Payment/notificationPaymentTable';
import {
    FetchNotificationTemplatesParams,
    NotificationTemplateResponse,
} from '@/types/paymentTypes';
import { RootState } from '@/lib/store';
import NotificationPaymentTable from '@/components/Tables/Payment/NotificationPaymentTable';
import NotificationTemplateModal from '@/components/Modal/Payment/notificationPaymentModal';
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
    removeTemplate,
    NotificationPaymentFilterState,
} from '@/lib/store/slices/tableSlices/Payment/notificationPaymentSlice';
import { openModal as openTemplateModal } from '@/lib/store/slices/modalSlices/Payment/notificationPaymentModalSlice';
import NotificationPaymentFilterPanel from '@/components/Sheet/payment/notificationPaymentFilterPanel';
import ConfirmDialog from '@/components/Dialog/ConfirmDialog';

function convertFiltersToApiParams(
    filters: NotificationPaymentFilterState,
): Partial<FetchNotificationTemplatesParams> {
    const params: Partial<FetchNotificationTemplatesParams> = {};

    if (filters.channel) {
        params.channel = filters.channel;
    }

    if (filters.event_type) {
        params.event_type = filters.event_type;
    }

    const activeLanguages = Object.entries(filters.language)
        .filter(([, isSelected]) => isSelected)
        .map(([language]) => language);
    if (activeLanguages.length === 1) {
        params.language = activeLanguages[0];
    }

    const activeStatuses = Object.entries(filters.status)
        .filter(([, isSelected]) => isSelected)
        .map(([status]) => status);
    if (activeStatuses.length === 1) {
        params.is_active = activeStatuses[0] === 'active';
    }

    return params;
}

function hasActiveFilters(filters: NotificationPaymentFilterState): boolean {
    return (
        filters.searchTerm.length > 0 ||
        filters.channel !== undefined ||
        filters.event_type !== undefined ||
        Object.values(filters.language).some(Boolean) ||
        Object.values(filters.status).some(Boolean)
    );
}

function getActiveFilterDescriptions(filters: NotificationPaymentFilterState): string[] {
    const descriptions: string[] = [];

    if (filters.channel) {
        const channelLabels: Record<string, string> = {
            EMAIL: 'Email',
            SMS: 'SMS',
            PUSH: 'Push',
            IN_APP: 'In-App',
        };
        descriptions.push(`Channel: ${channelLabels[filters.channel] || filters.channel}`);
    }

    if (filters.event_type) {
        const eventTypeLabels: Record<string, string> = {
            DEPOSIT_APPROVED: 'Deposit Approved',
            DEPOSIT_REJECTED: 'Deposit Rejected',
            WITHDRAWAL_APPROVED: 'Withdrawal Approved',
            WITHDRAWAL_REJECTED: 'Withdrawal Rejected',
            RECEIPT_UPLOADED: 'Receipt Uploaded',
            MANUAL_APPROVAL_REQUIRED: 'Manual Approval Required',
            DISPUTE_OPENED: 'Dispute Opened',
            DISPUTE_RESOLVED: 'Dispute Resolved',
        };
        descriptions.push(`Event: ${eventTypeLabels[filters.event_type] || filters.event_type}`);
    }

    const activeLanguages = Object.entries(filters.language)
        .filter(([, isSelected]) => isSelected)
        .map(([language]) => language);
    if (activeLanguages.length > 0) {
        const languageLabels: Record<string, string> = {
            'en-US': 'EN',
            'zh-CN': 'CN',
            'th-TH': 'TH',
            'es-ES': 'ES',
            'fr-FR': 'FR',
        };
        const languageNames = activeLanguages.map((lang) => languageLabels[lang] || lang);
        descriptions.push(`Language: ${languageNames.join(', ')}`);
    }

    const activeStatuses = Object.entries(filters.status)
        .filter(([, isSelected]) => isSelected)
        .map(([status]) => status);
    if (activeStatuses.length > 0) {
        const statusNames = activeStatuses.map((status) =>
            status === 'active' ? 'Active' : 'Inactive',
        );
        descriptions.push(`Status: ${statusNames.join(', ')}`);
    }

    return descriptions;
}

export default function NotificationPage() {
    const dispatch = useDispatch();
    const { tenantId } = useSelector((state: RootState) => state.tenantConfiguration);
    const { templates, loading, error, currentPage, totalCount, pageSize, searchTerm, filters } =
        useSelector((state: RootState) => state.notificationPayment);

    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [deletingTemplateId, setDeletingTemplateId] = useState<string | null>(null);
    const [confirmDelete, setConfirmDelete] = useState<{
        open: boolean;
        template: NotificationTemplateResponse | null;
    }>({ open: false, template: null });

    const loadNotificationTemplates = useCallback(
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
                    search: search.length >= 3 ? search : undefined,
                    ...filterParams,
                };

                console.log('[Notification Page] Fetching templates with params:', params);

                const data = await fetchNotificationTemplates(params);

                if (!data || !data.notifications) {
                    throw new Error('Invalid response format');
                }

                dispatch(setTemplates(data.notifications));
                dispatch(
                    setPagination({
                        currentPage: data.page ?? page,
                        totalPages: data.total_pages ?? 1,
                        totalCount: data.total_count ?? 0,
                    }),
                );
            } catch (err) {
                console.error('Failed to fetch notification templates:', err);
                dispatch(
                    setError(
                        err instanceof Error
                            ? err.message
                            : 'Failed to fetch notification templates',
                    ),
                );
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
        [tenantId, currentPage, searchTerm, pageSize, filters, dispatch],
    );

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            if (currentPage !== 1) {
                dispatch(setCurrentPage(1));
            } else {
                loadNotificationTemplates(1, searchTerm, pageSize, filters);
            }
        }, 500);

        return () => clearTimeout(timeoutId);
    }, [searchTerm]);

    useEffect(() => {
        loadNotificationTemplates(currentPage, searchTerm, pageSize, filters);
    }, [currentPage, pageSize, filters, tenantId]);

    const handleCreateTemplate = () => {
        if (!tenantId) {
            toast.error('No tenant selected');
            return;
        }

        dispatch(
            openTemplateModal({
                mode: 'add',
                tenantId: tenantId,
            }),
        );
    };

    const handleViewTemplate = (template: NotificationTemplateResponse) => {
        if (!tenantId) {
            toast.error('No tenant selected');
            return;
        }

        dispatch(
            openTemplateModal({
                mode: 'view',
                templateData: template,
                templateId: template.template_id,
                tenantId: tenantId,
            }),
        );
    };

    const handleEditTemplate = (template: NotificationTemplateResponse) => {
        if (!tenantId) {
            toast.error('No tenant selected');
            return;
        }

        dispatch(
            openTemplateModal({
                mode: 'edit',
                templateData: template,
                templateId: template.template_id,
                tenantId: tenantId,
            }),
        );
    };

    const handleDeleteTemplate = async (template: NotificationTemplateResponse) => {
        if (!tenantId) {
            toast.error('No tenant selected');
            return;
        }

        setConfirmDelete({
            open: true,
            template: template,
        });
    };

    const handleConfirmDelete = async () => {
        const template = confirmDelete.template;
        if (!template || !tenantId) return;

        setConfirmDelete({ open: false, template: null });
        setDeletingTemplateId(template.template_id);

        try {
            console.log('[Notification Page] Deleting template:', template.template_id);

            await deleteNotificationTemplate(template.template_id);

            dispatch(removeTemplate(template.template_id));

            toast.success(`Template "${template.template_name}" has been deactivated successfully`);
        } catch (err) {
            console.error('Failed to delete template:', err);
            const errorMessage = err instanceof Error ? err.message : 'Failed to delete template';
            toast.error(errorMessage);
        } finally {
            setDeletingTemplateId(null);
        }
    };

    const handleCancelDelete = () => {
        setConfirmDelete({ open: false, template: null });
    };

    const handlePageChange = (newPage: number, newRowsPerPage: number) => {
        if (newRowsPerPage !== pageSize) {
            dispatch(setPageSize(newRowsPerPage));
        } else {
            dispatch(setCurrentPage(newPage));
        }
    };

    const handleSearchChange = (term: string) => {
        dispatch(setSearchTerm(term));
    };

    const handleFilterClick = () => {
        setIsFilterOpen(true);
    };

    const handleFiltersChange = (newFilters: NotificationPaymentFilterState) => {
        dispatch(setFilters(newFilters));
    };

    const handleClearAllFilters = () => {
        dispatch(clearFilters());
    };

    if (error && !loading) {
        return (
            <div className="px-8 py-2">
                <div className="rounded-md border border-red-200 bg-red-50 p-4">
                    <h3 className="font-medium text-red-800">
                        Error Loading Notification Templates
                    </h3>
                    <p className="mt-1 text-red-600">{error}</p>
                    <button
                        onClick={() => loadNotificationTemplates(1, searchTerm, pageSize, filters)}
                        className="mt-2 rounded bg-red-600 px-4 py-2 text-white hover:bg-red-700"
                    >
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="w-full">
            <div className="px-8 py-2">
                <div className="mt-4 flex-shrink-0 space-y-4">
                    <div className="flex items-center justify-between">
                        <h1 className="text-xl font-semibold text-[#222222]">
                            Notification Template Management
                        </h1>
                        <button
                            onClick={handleCreateTemplate}
                            disabled={!tenantId}
                            className="flex h-[40px] w-[244px] items-center justify-center gap-5 rounded-[10px] bg-[#2463eb] text-white hover:bg-[#1d4ed8] disabled:cursor-not-allowed disabled:bg-gray-400"
                        >
                            + New Notification Template
                        </button>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                        <div className="w-full">
                            <Searchbar
                                triggerType="header"
                                color="#ffffff"
                                searchTerm={searchTerm}
                                onSearchChange={handleSearchChange}
                                placeholder="Search by Template Name or Code (supports partial match)"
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
                    <NotificationPaymentTable
                        tenantId={tenantId}
                        templates={templates}
                        loading={loading}
                        currentPage={currentPage}
                        totalCount={totalCount}
                        rowsPerPage={pageSize}
                        onPageChange={handlePageChange}
                        onViewTemplate={handleViewTemplate}
                        onEditTemplate={handleEditTemplate}
                        onDeleteTemplate={handleDeleteTemplate}
                        deletingTemplateId={deletingTemplateId}
                    />
                </div>

                <NotificationPaymentFilterPanel
                    isOpen={isFilterOpen}
                    onOpenChange={setIsFilterOpen}
                    currentFilters={filters}
                    onFiltersChange={handleFiltersChange}
                />

                <NotificationTemplateModal />

                <ConfirmDialog
                    open={confirmDelete.open}
                    onConfirm={handleConfirmDelete}
                    onCancel={handleCancelDelete}
                    message={
                        confirmDelete.template
                            ? `Are you sure you want to deactivate the template "${confirmDelete.template.template_name}"? This will make the template inactive but preserve it for audit purposes.`
                            : ''
                    }
                />
            </div>
        </div>
    );
}
