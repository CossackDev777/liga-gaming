export interface VIPTierBenefits {
    upgrade_bonus_amount: number;
    birthday_bonus_amount: number;
    daily_withdrawal_limit_count: number;
    daily_withdrawal_max_amount: number;
}

export interface VIPTierLevelUpRequirements {
    monthly_deposit_required: number;
}

export interface VIPTierRetentionRequirements {
    monthly_renewal_amount: number;
    monthly_deposit_required: number;
    monthly_turnover_required: number;
}

export interface VIPTierCurrencyConfig {
    benefits: VIPTierBenefits;
    levelup_requirements: VIPTierLevelUpRequirements;
    retention_requirements: VIPTierRetentionRequirements;
}

export interface VIPTierCurrencyConfigs {
    [currency: string]: VIPTierCurrencyConfig;
}

export interface VIPTierDailyCashRebateRates {
    esports: number;
    live_casino: number;
    slots: number;
    sportsbook: number;
    fishing?: number;
    arcade?: number;
    cockflight?: number;
    lottery?: number;
    horse_racing?: number;
    poker?: number;
}

export type VIPTierDailyCashBackRates = VIPTierDailyCashRebateRates;

export interface VIPTierGlobalSettings {
    referral_friend_enabled: boolean;
    auto_approval_enabled: boolean;
}

export interface VIPTierBenefitsData {
    global_settings: VIPTierGlobalSettings;
    daily_cash_rebate_rates: VIPTierDailyCashRebateRates;
    daily_cash_back_rates: VIPTierDailyCashBackRates;
    currency_configs: VIPTierCurrencyConfigs;
}

export interface VIPTier {
    tier_id: string;
    tier_name: string;
    tier_level: number;
    tier_code: string;
    tier_color: string;
    display_order: number;
    is_active: boolean;
    tier_image_url: string | null;
    benefits: VIPTierBenefitsData;
    created_at: number;
    updated_at: number;
}

export interface VIPTiersResponse {
    data: VIPTier[];
    total_count: number;
    page: number;
    page_size: number;
    total_pages: number;
}

export interface UpdateVIPTierPayload {
    current_version: number;
    benefits: VIPTierBenefitsData;
}

export interface UpdateVIPTierResponse {
    success: boolean;
    data?: VIPTier;
    error?: string;
}

export interface UploadImageResponse {
    success: boolean;
    data?: {
        image_url: string;
    };
    error?: string;
}
