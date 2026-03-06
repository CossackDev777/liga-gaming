export enum KycApplicationStatus {
    PENDING = 'pending',
    APPROVED = 'approved',
    REJECTED = 'rejected',
    IN_REVIEW = 'in_review',
}

export enum KycApplicationRequesterType {
    SYSTEM = 'system',
    USER = 'user',
    ADMIN = 'admin',
}

export interface KycApplicationRequester {
    user_id: string;
    user_name: string;
    type: KycApplicationRequesterType;
    time: number;
}

export interface KycApplication {
    kyc_application_id: string;
    tenant_id: string;
    user_id: string;
    user_name?: string;
    user_email?: string;
    user_phone?: string;
    full_name?: string;
    tags?: string[];
    requested?: KycApplicationRequester;
    currency?: string;
    status: KycApplicationStatus;
    last_access_url?: string;
    remarks?: string;
    created_at: number;
    updated_at: number;
    level?: string;
}

export interface CreateKycApplicationRequest {
    user_id?: string;
    user_name: string;
    user_email?: string;
    user_phone?: string;
    requested?: KycApplicationRequester;
    currency?: string;
    last_access_url?: string;
    remarks?: string;
}

export interface KycApplicationResponse {
    application: KycApplication;
}

export interface GetKycApplicationRequest {
    kyc_application_id: string;
}

export interface UpdateKycApplicationRequest {
    kyc_application_id: string;
    currency?: string;
    status?: KycApplicationStatus;
    last_access_url?: string;
    remarks?: string;
}

export interface DeleteKycApplicationRequest {
    kyc_application_id: string;
}

export interface ListKycApplicationsResponse {
    data: KycApplication[];
    total_count: number;
    page: number;
    page_size: number;
}

export interface KycManagement {
    kycApplicationId: string;
    tenantId: string;
    userId: string;
    userName?: string;
    userEmail?: string;
    userPhone?: string;
    fullName?: string;
    tags?: string[];
    requested?: KycApplicationRequester;
    currency?: string;
    status: KycApplicationStatus;
    lastAccessUrl?: string;
    remarks?: string;
    createdAt: number;
    updatedAt: number;
}

export interface GetKycApplicationsParams {
    page?: number;
    page_size?: number;
    user_id?: string;
    user_name?: string;
    user_email?: string;
    user_phone?: string;
    search?: string;
    currency?: string;
    status?: KycApplicationStatus;
}

export type GetKycApplicationsResponse = ListKycApplicationsResponse;

export type CreateKycApplicationParams = CreateKycApplicationRequest;

export type UpdateKycApplicationParams = UpdateKycApplicationRequest;

export type CreateKycApplicationResponse = KycApplicationResponse;

export interface KycFilterState {
    searchTerm?: string;
    status?: KycApplicationStatus;
    currency?: string;
    [key: string]:
        | string
        | number
        | boolean
        | Record<string, boolean>
        | Record<string, number | null>
        | Date
        | string[]
        | null
        | undefined;
}

export interface KycFilterPanelProps {
    isOpen: boolean;
    setIsOpen: (open: boolean) => void;
    onFiltersChange: (filters: KycFilterState) => void;
    currentFilters: KycFilterState;
}

export interface KycManagementTableProps {
    isLoading: boolean;
    currentPage?: number;
    totalCount?: number;
    rowsPerPage?: number;
    onPageChange?: (page: number, pageSize: number) => void;
    onRemark?: (kycApplication: KycManagement) => void;
    onSendRequest?: (kycApplicationId: string) => Promise<void>;
    onApprove?: (kycApplicationId: string) => Promise<void>;
    onReject?: (kycApplicationId: string) => Promise<void>;
    kycApplications: KycManagement[];
}
