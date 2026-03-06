import { CATEGORY_TYPES } from '@/utils/constants/promotion';

export type PromotionCategoryKey = keyof typeof CATEGORY_TYPES | '';
export type PromotionStatusType = 'ACTIVE' | 'INACTIVE' | 'DRAFT' | 'EXPIRED';
export type PromotionTypeKey = 'DEPOSIT_BONUS' | 'CASH_BACK' | 'REWARD_POINT' | 'REFERRAL';
export type BonusStructureType = 'PERCENTAGE' | 'FIXED' | 'TIER' | 'FREE_SPIN' | 'CASH_BACK';
export type TargetAudienceType = 'ALL' | 'NEW_USER' | 'VIP_TIER' | 'CUSTOM';
export type SortByField = 'created_at' | 'start_date' | 'end_date' | 'position';
export type SortOrder = 'asc' | 'desc';

export interface PromotionApi {
    promotion_id: string;
    position: string;
    name: string;
    description: string;
    categories: string[];
    status: PromotionStatusType;
    start_date: number;
    end_date: number;
    created_at: number;
    updated_at: number;
}

export interface Promotion {
    promotionId: string;
    position: string;
    name: string;
    description: string;
    categories: string[];
    status: PromotionStatusType;
    startDate: number;
    endDate: number;
    createdAt: number;
    updatedAt: number;
}

export interface GetPromotionsParams {
    page?: number;
    page_size?: number;
    status?: PromotionStatusType | string;
    promotion_type?: PromotionTypeKey | string;
    bonus_structure_type?: BonusStructureType;
    category?: string;
    start_date_from?: number;
    start_date_to?: number;
    search?: string;
    sort_by?: SortByField;
    sort_order?: SortOrder;
}

export interface GetPromotionsResponse {
    data: PromotionApi[];
    pagination: {
        total_count: number;
        page: number;
        page_size: number;
        total_pages: number;
        has_next_page: boolean;
        has_previous_page: boolean;
    };
}

export interface PromotionAndRewardFilterState {
    searchTerm?: string;
    statuses: Record<PromotionStatusType, boolean>;
    promotionTypes: Record<string, boolean>;
    category?: string;
    start_date_from?: number;
    start_date_to?: number;
    name?: string;
    code?: string;
    [key: string]: string | number | boolean | Record<string, boolean> | undefined;
}

export interface PromotionAndRewardFilterPanelProps {
    isOpen: boolean;
    setIsOpen: (open: boolean) => void;
    onFiltersChange: (filters: PromotionAndRewardFilterState) => void;
    currentFilters: PromotionAndRewardFilterState;
}

export interface PromotionManagementTableProps {
    isLoading: boolean;
    currentPage?: number;
    totalCount?: number;
    rowsPerPage?: number;
    onPageChange?: (page: number, data: number) => void;
    promotions: Promotion[];
}

export type BonusDataEntry = {
    promotionName: string;
    shortDesc: string;
    fullDesc: string;
    thumbnail: File | null;
    banner: File | null;
    terms: string;
    promotionCode?: string;
    promotionType?: string;
    bannerPosition?: string;
    dateRange?: Date[] | null;
};

interface BasePromotionFormValues {
    name: string;
    promotionCode: string;
    promotionType: string;
    description: string;
    bannerPosition: string;
    dateRange: Date[] | null;
    categories: string[];
    languages: string[];
    selectedLanguage: string;
    bonusData: Record<string, BonusDataEntry>;
    bonusPercentage: string;
    turnoverMultiplier: string;
    expiryDays: string;
    applyToDeposit: string;
    bonusMethod: string;
    isNewUsersOnly: boolean;
    vipLevels: string[];
    totalClaims: string;
    claimsPerUser: string;
    frequency: string;
    gameConfig: Record<string, Record<string, boolean>>;
}

// when bonusType = "percentage"
export interface PromotionFormValuesPercentage extends BasePromotionFormValues {
    bonusType: 'percentage';
    currency: PercentageCurrencyType[];
}

// when bonusType = "fixed"
export interface PromotionFormValuesFixed extends BasePromotionFormValues {
    bonusType: 'fixed';
    currency: FixedCurrencyType[];
}

// when bonusType = "freeSpin"
export interface PromotionFormValuesFreeSpin extends BasePromotionFormValues {
    bonusType: 'freeSpin';
    currency: FreeSpinCurrencyType[];
}

// when bonusType = "tiered"
export interface PromotionFormValuesTiered extends BasePromotionFormValues {
    bonusType: 'tiered';
    currency: TiersCurrencyType[];
}

export type PromotionFormValues =
    | PromotionFormValuesPercentage
    | PromotionFormValuesFixed
    | PromotionFormValuesTiered
    | PromotionFormValuesFreeSpin;

export type PercentageCurrencyType = {
    currencyCode: string;
    bonusAmount: string;
    minimumDeposit: string;
    maximumDeposit: string;
    status: boolean;
};

export type FixedCurrencyType = {
    currencyCode: string;
    bonusAmount: string;
    minimumDeposit: string;
    status: boolean;
};

export type FreeSpinCurrencyType = {
    currencyCode: string;
    spinValue: string;
    minimumDeposit: string;
    maximumWin: string;
    status: boolean;
};

interface TierBase {
    minAmount: string;
    maxAmount: string;
    active: boolean;
}

interface PercentageTier extends TierBase {
    bonusType: 'percentage';
    bonusPercentage: string;
    maximumBonusAmount: string;
}

interface FixedTier extends TierBase {
    bonusType: 'fixed';
    bonusAmount: string;
}

export type TiersComplexType = PercentageTier | FixedTier;

export interface TiersCurrencyType {
    currencyCode: string;
    tiers: TiersComplexType[];
}

// Types for POST /promotions

export type ApplyToDeposit = 'FIRST_DEPOSIT_ONLY' | 'ALL_DEPOSITS';

export type FrequencyRestriction = 'ONCE_PER_LIFE_TIME' | 'UNLIMITED';

export interface PromotionContent {
    language_code: string;
    name: string;
    short_description: string;
    full_description: string;
    terms_and_conditions: string;
    banner_image_url?: string;
    thumbnail_image_url?: string;
}

export interface PercentageConfig {
    currency: string;
    max_deposit: number;
    min_deposit: number;
    max_bonus_amount: number;
}

export interface FixedConfig {
    currency: string;
    bonus_amount: number;
    min_deposit: number;
}

export interface TierConfig {
    currency: string;
    tier_level: number;
    min_deposit: number;
    max_deposit?: number;
    bonus_percentage: number;
}

export interface BonusConfig {
    bonus_structure_type: BonusStructureType;
    turnover_multiplier: number;
    expiry_days: number;
    apply_to_deposit: ApplyToDeposit;
    percentage_configs?: PercentageConfig[];
    fixed_configs?: FixedConfig[];
    tier_configs?: TierConfig[];
}

export interface GameEligibility {
    eligibility_id?: string;
    game_category: string;
}

export interface TargetAudience {
    target_type: TargetAudienceType[];
    new_user_eligibility_days?: number;
    claims_per_user?: number;
    frequency_restriction?: FrequencyRestriction;
    target_value?: string[];
}

export interface CreatePromotionRequest {
    tenant_id: string;
    code: string;
    title: string;
    description: string;
    promotion_type: PromotionTypeKey;
    banner_position: string;
    start_date: number;
    end_date: number;
    status: PromotionStatusType;
    categories: string[];
    display_order: number;
    contents: PromotionContent[];
    bonus_config: BonusConfig;
    game_eligibility: GameEligibility[];
    target_audience: TargetAudience;
}

export interface PromotionContentResponse extends PromotionContent {
    content_id: string;
    created_at: number;
    updated_at: number;
}

export interface TypeSpecificConfig {
    config_id: string;
    currency: string;
    [key: string]: string | number | boolean;
}

export interface BonusConfigResponse {
    bonus_id: string;
    bonus_structure_type: BonusStructureType;
    turnover_multiplier: number;
    expiry_days: number;
    apply_to_deposit: ApplyToDeposit;
    type_specific_configs: TypeSpecificConfig[];
}

export interface GameEligibilityResponse extends GameEligibility {
    eligibility_id: string;
}

export interface TargetAudienceResponse extends TargetAudience {
    audience_id: string;
}

export interface CreatePromotionResponse {
    promotion_id: string;
    tenant_id: string;
    code: string;
    title: string;
    description: string;
    promotion_type: PromotionTypeKey;
    banner_position: string;
    start_date: number;
    end_date: number;
    status: PromotionStatusType;
    categories: string[];
    display_order: number;
    created_at: string;
    updated_at: string;
    created_by: string;
    timestamp: number;
    contents: PromotionContentResponse[];
    bonus_config: BonusConfigResponse;
    game_eligibility: GameEligibilityResponse[];
    target_audience: TargetAudienceResponse;
}

// Types for GET /promotions/{id}

export interface GetPromotionDetailResponse {
    promotion_id: string;
    name: string;
    code: string;
    promotion_type: string;
    description: string;
    banner_position: string;
    start_date: number;
    end_date: number;
    categories: string[];
    contents: PromotionContentResponse[];
}

// Types for GET /promotions/{id}/target

export interface GetPromotionTargetDetailsResponse {
    is_new_user_only: boolean;
    vip_levels: string[];
    total_claims_allowed: number;
    claims_per_user: number;
    frequency_restriction: string;
}

// Types for GET /promotions/{id}/bonus

export interface CurrencyLimitPercentage {
    currency_code: string;
    min_deposit: string;
    is_active: boolean;
    max_bonus_amount: string;
    max_deposit: string;
}

export interface CurrencyLimitFixed {
    currency_code: string;
    min_deposit: string;
    is_active: boolean;
    bonus_amount: string;
}

export interface TierLevel {
    currency_code: string;
    tier_level: number;
    min_deposit: string;
    max_deposit: string;
    bonus_percentage?: string;
    bonus_amount?: string;
    is_active: boolean;
}

interface BonusConfigPercentage {
    bonus_type: 'PERCENTAGE';
    bonus_percentage: string;
    turnover_multiplier: string;
    expiry_days: number;
    apply_to_deposit: 'FIRST_DEPOSIT_ONLY' | 'ALL_DEPOSITS';
    max_claim_count: number;
    currency_limits: CurrencyLimitPercentage[];
}

interface BonusConfigFixed {
    bonus_type: 'FIXED';
    turnover_multiplier: string;
    expiry_days: number;
    apply_to_deposit: 'FIRST_DEPOSIT_ONLY' | 'ALL_DEPOSITS';
    max_claim_count: number;
    currency_limits: CurrencyLimitFixed[];
}

interface BonusConfigTier {
    bonus_type: 'TIER';
    expiry_days: number;
    apply_to_deposit: 'FIRST_DEPOSIT_ONLY' | 'ALL_DEPOSITS';
    bonus_method: 'FIXED' | 'PERCENTAGE';
    max_claim_count: number;
    tier_levels: TierLevel[];
}

interface GetPromotionBonusPercentageDetails {
    bonus_id: string;
    bonus_structure_type: 'PERCENTAGE';
    config: BonusConfigPercentage;
}

interface GetPromotionBonusFixedDetails {
    bonus_id: string;
    bonus_structure_type: 'FIXED';
    config: BonusConfigFixed;
}

interface GetPromotionBonusTierDetails {
    bonus_id: string;
    bonus_structure_type: 'TIER';
    config: BonusConfigTier;
}

export type GetPromotionBonusDetailsResponse =
    | GetPromotionBonusPercentageDetails
    | GetPromotionBonusFixedDetails
    | GetPromotionBonusTierDetails;

// Types for GET /promotions/usage

export interface CurrencyAmount {
    currency: string;
    total_amount: number;
}

export interface GetPromotionsUsageRequest {
    tenant_id: string;
    promotion_id: string;
}

export interface GetPromotionsUsageResponse {
    unique_user_claims: number;
    active_bonuses: number;
    total_completed: number;
    conversion: number;
    expired: number;
    bonus_issued: CurrencyAmount[];
    total_turnover: CurrencyAmount[];
}

// Types for GET /promotions/thumbnails

export interface GetPromotionThumbnails {
    name: string;
    short_description: string;
    language: string;
    thumbnail_image_url: string;
}

// Types for GET /promotions/banners

export interface GetPromotionBanners {
    name: string;
    short_description: string;
    language: string;
    banner_image_url: string;
}

export interface ActiveCategory {
    category_name: string;
    category_value: string;
}

export interface GetActiveCategoriesResponse {
    categories: ActiveCategory[];
}

export interface GameData {
    game_id: string;
    code: string;
    provider_name: string;
    name: string;
    image_url: string;
    is_active: boolean;
    is_popular: boolean;
    is_hot: boolean;
    aggregator_id: string;
}

export interface GamesMeta {
    page: number;
    page_size: number;
    total_count: number;
    total_pages: number;
    total_active: number;
}

export interface GetGamesByCategoryResponse {
    data: GameData[];
    meta: GamesMeta;
}
