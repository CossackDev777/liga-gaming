import { FC, useCallback, useEffect, useState } from 'react';
import { Filter } from 'lucide-react';
import { useSelector } from 'react-redux';

import {
    KycManagement,
    KycApplication,
    GetKycApplicationsResponse,
    KycFilterState,
    KycApplicationStatus,
} from '@/types/kycManagementTypes';
import { RootState } from '@/lib/store';
import { Button } from '@/components/ui/button';
import Searchbar from '@/components/Search/Search';
import { useDebounce } from '@/hooks/useDebounce';
import { INITIAL_LIMIT, INITIAL_PAGE } from '@/utils/constants';
import { getKycApplications, updateKycApplication } from '@/data/api/KYC/kycApi';
import KycFilterPanel, {
    defaultKycFilterState,
} from '@/components/Sheet/kycManagement/kycFilterPanel';
import KYCManagementTable from '@/components/Tables/KYCManagement/KYCManagementTable';
import RemarkModal from '@/components/Modal/KYC/RemarkModal';
import ConfirmationModal from '@/components/Modal/KYC/ConfirmationModal';

const kycApplicationsApiAdapter = (application: KycApplication): KycManagement => {
    const {
        kyc_application_id: kycApplicationId,
        tenant_id: tenantId,
        user_id: userId,
        user_name: userName,
        user_email: userEmail,
        user_phone: userPhone,
        full_name: fullName,
        tags,
        requested,
        currency,
        status,
        last_access_url: lastAccessUrl,
        remarks,
        created_at: createdAt,
        updated_at: updatedAt,
    } = application;

    return {
        kycApplicationId,
        tenantId,
        userId,
        userName,
        userEmail,
        userPhone,
        fullName,
        tags,
        requested,
        currency,
        status,
        lastAccessUrl,
        remarks,
        createdAt,
        updatedAt,
    };
};

const KycTableView: FC<{
    onCreateNew: () => void;
}> = () => {
    const { tenantId } = useSelector((state: RootState) => state.tenantConfiguration);

    const [searchTerm, setSearchTerm] = useState<string>('');
    const [isFilterOpen, setIsFilterOpen] = useState<boolean>(false);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [kycApplications, setKycApplications] = useState<KycManagement[]>([]);
    const [pageSize, setPageSize] = useState<number>(INITIAL_LIMIT);
    const [currentPage, setCurrentPage] = useState<number>(INITIAL_PAGE);
    const [totalCount, setTotalCount] = useState<number | undefined>();
    const [filters, setFilters] = useState<KycFilterState>(defaultKycFilterState);
    const [isRemarkModalOpen, setIsRemarkModalOpen] = useState<boolean>(false);
    const [selectedApplication, setSelectedApplication] = useState<KycManagement | null>(null);
    const [isConfirmModalOpen, setIsConfirmModalOpen] = useState<boolean>(false);
    const [confirmAction, setConfirmAction] = useState<{
        type: 'sendRequest' | 'approve' | 'reject';
        id: string;
    } | null>(null);
    const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

    const debouncedSearchValue = useDebounce(
        (e: string) => setFilters((prev: KycFilterState) => ({ ...prev, searchTerm: e })),
        400,
    );

    const loadKycApplications = useCallback(
        async ({
            currentPage,
            pageSize,
            filters,
        }: {
            currentPage: number;
            pageSize: number;
            filters: KycFilterState;
        }) => {
            if (!tenantId) return;

            setIsLoading(true);

            try {
                const res: GetKycApplicationsResponse = await getKycApplications({
                    page: currentPage,
                    page_size: pageSize,
                    search: filters.searchTerm,
                    status: filters.status,
                    currency: filters.currency,
                });

                setTotalCount(res.total_count);
                setKycApplications(res.data.map(kycApplicationsApiAdapter));
            } catch (e) {
                console.error('Failed to load KYC applications:', e);
            }
            setIsLoading(false);
        },
        [tenantId],
    );

    useEffect(() => {
        loadKycApplications({ currentPage, pageSize, filters });
    }, [currentPage, pageSize, filters, loadKycApplications]);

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

    const handleFilterChange = useCallback((updatedFilters: KycFilterState) => {
        setFilters(updatedFilters);
    }, []);

    const handleRemark = (application: KycManagement) => {
        setSelectedApplication(application);
        setIsRemarkModalOpen(true);
    };

    const handleRemarkSuccess = async () => {
        await loadKycApplications({ currentPage, pageSize, filters });
        setIsRemarkModalOpen(false);
        setSelectedApplication(null);
    };

    const handleSendRequest = async (kycApplicationId: string) => {
        setConfirmAction({ type: 'sendRequest', id: kycApplicationId });
        setIsConfirmModalOpen(true);
    };

    const handleApprove = async (kycApplicationId: string) => {
        setConfirmAction({ type: 'approve', id: kycApplicationId });
        setIsConfirmModalOpen(true);
    };

    const handleReject = async (kycApplicationId: string) => {
        setConfirmAction({ type: 'reject', id: kycApplicationId });
        setIsConfirmModalOpen(true);
    };

    const handleConfirmAction = async () => {
        if (!confirmAction || !tenantId) return;

        setIsSubmitting(true);
        try {
            const statusMap = {
                sendRequest: KycApplicationStatus.IN_REVIEW,
                approve: KycApplicationStatus.APPROVED,
                reject: KycApplicationStatus.REJECTED,
            };

            await updateKycApplication({
                kyc_application_id: confirmAction.id,
                status: statusMap[confirmAction.type],
            });

            await loadKycApplications({ currentPage, pageSize, filters });
            setIsConfirmModalOpen(false);
            setConfirmAction(null);
        } catch (error) {
            console.error('Failed to update KYC application:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const getConfirmationContent = () => {
        if (!confirmAction) return { title: '', message: '', confirmText: '' };

        const contentMap = {
            sendRequest: {
                title: 'Send Request',
                message: 'Are you sure you want to send this KYC request to the user?',
                confirmText: 'Send',
            },
            approve: {
                title: 'Approve Application',
                message: 'Are you sure you want to approve this KYC application?',
                confirmText: 'Approve',
            },
            reject: {
                title: 'Reject Application',
                message: 'Are you sure you want to reject this KYC application?',
                confirmText: 'Reject',
            },
        };

        return contentMap[confirmAction.type];
    };

    return (
        <div className="px-8 py-2">
            <div className="mt-4">
                <div className="flex items-center justify-between">
                    <h1 className="text-xl font-semibold text-[#222222]">KYC Management</h1>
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
                        <KYCManagementTable
                            kycApplications={kycApplications}
                            isLoading={isLoading}
                            onPageChange={handlePageChange}
                            currentPage={currentPage}
                            totalCount={totalCount}
                            rowsPerPage={pageSize}
                            onRemark={handleRemark}
                            onSendRequest={handleSendRequest}
                            onApprove={handleApprove}
                            onReject={handleReject}
                        />
                        <KycFilterPanel
                            isOpen={isFilterOpen}
                            setIsOpen={setIsFilterOpen}
                            currentFilters={filters}
                            onFiltersChange={handleFilterChange}
                        />
                    </div>
                </div>
            </div>

            {/* Remark Modal */}
            {selectedApplication && (
                <RemarkModal
                    isOpen={isRemarkModalOpen}
                    onClose={() => {
                        setIsRemarkModalOpen(false);
                        setSelectedApplication(null);
                    }}
                    onSuccess={handleRemarkSuccess}
                    kycApplicationId={selectedApplication.kycApplicationId}
                    currentRemark={selectedApplication.remarks}
                />
            )}

            {/* Confirmation Modal */}
            {confirmAction && (
                <ConfirmationModal
                    isOpen={isConfirmModalOpen}
                    onClose={() => {
                        setIsConfirmModalOpen(false);
                        setConfirmAction(null);
                    }}
                    onConfirm={handleConfirmAction}
                    title={getConfirmationContent().title}
                    message={getConfirmationContent().message}
                    confirmText={getConfirmationContent().confirmText}
                    isSubmitting={isSubmitting}
                />
            )}
        </div>
    );
};

export default KycTableView;
