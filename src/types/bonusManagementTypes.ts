export type BonusStatusType =
    | 'PENDING'
    | 'CHECKING'
    | 'ACTIVE'
    | 'COMPLETED'
    | 'CANCELLED'
    | 'EXPIRED'
    | 'REJECTED';

export type BonusTypeKey = 'NO_DEPOSIT' | 'FREE_SPINS' | 'MANUAL';

export type PromotionTypeFilter = 'DEPOSIT_BONUS' | 'FREE_SPINS' | 'CASHBACK' | 'REWARD_POINT';

export type CurrencyCode = 'MYR' | 'THB' | 'USD' | 'SGD';

export interface PendingApprovalBonusApi {
    bonus_id: string;
    user_id: string;
    username: string;
    user_email: string;
    user_phone: string;
    user_tags: string[];
    bonus_type: BonusTypeKey;
    status: BonusStatusType;
    bonus_amount: number;
    currency: string;
    turnover_requirement: number;
    turnover_completed: number;
    turnover_progress: number;
    has_promotion: boolean;
    promotion_name: string | null;
    promotion_type: string | null;
    created_at: number;
    last_updated_by: string | null;
    last_updated_time: number | null;
}

export interface PendingApprovalBonus {
    bonusId: string;
    userId: string;
    username: string;
    userEmail: string;
    userPhone: string;
    userTags: string[];
    bonusType: BonusTypeKey;
    status: BonusStatusType;
    bonusAmount: number;
    currency: string;
    turnoverRequirement: number;
    turnoverCompleted: number;
    turnoverProgress: number;
    hasPromotion: boolean;
    promotionName: string | null;
    promotionType: string | null;
    createdAt: number;
    lastUpdatedBy: string | null;
    lastUpdatedTime: number | null;
}

export interface BonusClaimApi {
    claim_id: string;
    bonus_id: string;
    tenant_id: string;
    user_id: string;
    username: string;
    bonus_name: string;
    bonus_type: BonusTypeKey;
    claimed_amount: number;
    currency: string;
    claim_date: number;
    expiry_date: number;
    status: BonusStatusType;
    created_at: number;
}

export interface BonusClaim {
    claimId: string;
    bonusId: string;
    tenantId: string;
    userId: string;
    username: string;
    bonusName: string;
    bonusType: BonusTypeKey;
    claimedAmount: number;
    currency: string;
    claimDate: number;
    expiryDate: number;
    status: BonusStatusType;
    createdAt: number;
}

export interface GetPendingApprovalBonusesParams {
    page?: number;
    page_size?: number;
    status?: BonusStatusType;
    bonus_type?: BonusTypeKey;
    user_id?: string;
    username?: string;
    promotion_id?: string;
    promotion_type?: PromotionTypeFilter;
    currency?: CurrencyCode;
    date_from?: number;
    date_to?: number;
    include_user_details?: boolean;
    include_promotion_details?: boolean;
    sort_by?: 'created_at' | 'amount' | 'turnover_progress' | 'username';
    sort_order?: 'asc' | 'desc';
}

export interface GetBonusClaimsParams {
    tenant_id: string;
    page: number;
    page_size: number;
    statuses?: BonusStatusType[];
    bonus_types?: BonusTypeKey[];
    search?: string;
    username?: string;
    start_date?: number;
    end_date?: number;
}

export interface BonusesSummary {
    total_active_bonuses: number;
    total_active_amount: number;
    pending_turnover_by_currency: Record<string, number>;
}

export interface GetPendingApprovalBonusesResponse {
    bonuses: PendingApprovalBonusApi[];
    summary: BonusesSummary;
    page: number;
    page_size: number;
    total_count: number;
    total_pages: number;
    timestamp: number;
    request_id: string;
}

export interface GetBonusClaimsResponse {
    items: BonusClaimApi[];
    total_count: number;
    page: number;
    page_size: number;
}

export interface CreateManualBonusParams {
    username: string;
    bonus_amount: number;
    currency: string;
    turnover_multiplier: number;
    reason?: string;
    games_allowed?: string[];
    expiry_days?: number;
    notify_user?: boolean;
    reference_id?: string;
}

export interface CreateManualBonusResponse {
    bonus_id: string;
    username: string;
    bonus_type: 'MANUAL';
    status: BonusStatusType;
    bonus_amount: number;
    turnover_requirement: number;
    expiry_date: number;
    reference_id?: string;
    message: string;
    timestamp: number;
    request_id: string;
}

export interface CreateBulkManualBonusParams {
    usernames: string[];
    bonus_amount: number;
    currency: string;
    turnover_multiplier: number;
    reason?: string;
    games_allowed?: string[];
    expiry_days?: number;
    notify_user?: boolean;
}

export interface BulkBonusResult {
    username: string;
    bonus_id?: string;
    status: 'success' | 'failed';
    error?: string;
    message: string;
}

export interface CreateBulkManualBonusResponse {
    success_count: number;
    failure_count: number;
    results: BulkBonusResult[];
    message: string;
    timestamp: number;
    request_id: string;
}

export type BonusActionType = 'approved' | 'rejected' | 'checking';
export type ReviewStatusOption = 'CHECKING' | 'ACTIVE' | 'REJECTED';

export interface UpdateBonusStatusParams {
    bonus_id: string;
    action: BonusActionType;
    reason?: string;
    approval_notes?: string;
}

export interface UpdateBonusStatusResponse {
    action: BonusActionType;
    status: BonusStatusType;
    previous_status: BonusStatusType;
    message: string;
    timestamp: number;
    request_id: string;
}

export interface BonusManagementFilterState {
    searchTerm: string;
    username: string;
    usernameSort: 'asc' | 'desc' | null;
    statuses: Record<BonusStatusType, boolean>;
    bonusTypes: Record<BonusTypeKey, boolean>;
    promotionTypes: Record<PromotionTypeFilter, boolean>;
    currencies: Record<CurrencyCode, boolean>;
    startDate: number | null;
    endDate: number | null;
}

export const BONUS_TYPE_LABELS: Record<BonusTypeKey, string> = {
    NO_DEPOSIT: 'No Deposit',
    FREE_SPINS: 'Free Spins',
    MANUAL: 'Manual',
};

export const BONUS_STATUS_LABELS: Record<BonusStatusType, string> = {
    PENDING: 'Pending',
    CHECKING: 'Checking',
    ACTIVE: 'Active',
    COMPLETED: 'Completed',
    CANCELLED: 'Cancelled',
    EXPIRED: 'Expired',
    REJECTED: 'Rejected',
};

export const PROMOTION_TYPE_LABELS: Record<PromotionTypeFilter, string> = {
    DEPOSIT_BONUS: 'Deposit Bonus',
    FREE_SPINS: 'Free Spins',
    CASHBACK: 'Cashback',
    REWARD_POINT: 'Reward Point',
};

export const CURRENCY_LABELS: Record<CurrencyCode, string> = {
    MYR: 'RM',
    THB: 'TH',
    USD: 'USD',
    SGD: 'SGD',
};
