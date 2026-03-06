// ============================================
// Payment Gateway Types
// ============================================

export interface PaymentGatewayLimits {
    limit_id?: string;
    gateway_id?: string;
    currency?: string;
    min_amount: number;
    max_amount: number;
    daily_limit: number;
    created_at?: number;
    updated_at?: number;
}

export interface PaymentGatewayUsageStats {
    total_transactions: number;
    success_rate: number;
    total_volume: number;
}

// PaymentOption as returned in GET responses (has extra fields)
export interface PaymentOption {
    option_uuid?: string;
    gateway_id?: string;
    option_id: string;
    display_name: string;
    icon_url: string;
    display_order?: number;
    created_at?: number;
    updated_at?: number;
}

// PaymentOption for POST/PATCH requests (minimal fields only)
export interface PaymentOptionInput {
    option_id: string;
    display_name: string;
    icon_url: string;
}

// Limits for POST/PATCH requests (minimal fields only)
export interface PaymentGatewayLimitsInput {
    currency: string;
    min_amount: number;
    max_amount: number;
    daily_limit: number;
}

// API Response type for GET /payment/gateways
export interface PaymentGateway {
    gateway_id: string;
    gateway_code: string;
    gateway_name: string;
    provider: string;
    adapter_class?: string;
    type: 'FIAT' | 'CRYPTO' | 'fiat' | 'crypto';
    flow_type: 'QR_PAY' | 'BANK_TRANSFER';
    status: 'ACTIVE' | 'INACTIVE' | 'MAINTENANCE' | 'active' | 'inactive' | 'maintenance';
    api_mode?: 'production' | 'sandbox';
    webhook_enabled?: boolean;
    // These are comma-separated strings from backend
    required_fields?: string;
    optional_fields?: string;
    // Newline-separated "key: description" pairs
    field_descriptions?: string;
    logo_url: string;
    currencies?: string[];
    payment_options?: PaymentOption[];
    gateway_limits?: PaymentGatewayLimits[];
    // Legacy field names for backwards compatibility
    limits?: PaymentGatewayLimits | PaymentGatewayLimits[];
    usage_stats?: PaymentGatewayUsageStats;
    created_at: number;
    updated_at: number;
}

// POST /payment/gateways request - NO configuration object, minimal payment_options
export interface CreateGatewayParams {
    gateway_code: string;
    gateway_name: string;
    provider: string;
    type: 'fiat' | 'crypto';
    flow_type: 'QR_PAY' | 'BANK_TRANSFER';
    adapter_class?: string;
    logo_url: string;
    api_mode?: 'production' | 'sandbox';
    webhook_enabled?: boolean;
    // Comma-separated strings
    required_fields?: string;
    optional_fields?: string;
    // Newline-separated "key: description" pairs
    field_descriptions?: string;
    // Minimal payment_options - only option_id, display_name, icon_url
    payment_options?: PaymentOptionInput[];
    // Minimal limits - only currency, min_amount, max_amount, daily_limit
    limits?: PaymentGatewayLimitsInput[];
}

// POST /payment/gateways response
export interface CreateGatewayResponse {
    gateway_id: string;
    gateway_code: string;
    gateway_name: string;
    provider: string;
    type: 'FIAT' | 'CRYPTO' | 'fiat' | 'crypto';
    currencies?: string[];
    flow_type: 'QR_PAY' | 'BANK_TRANSFER';
    status: string;
    logo_url: string;
    created_at: number;
    message: string;
    timestamp: number;
    request_id: string;
}

// PATCH /payment/gateways/{gatewayId} request - NO configuration object
export interface UpdateGatewayParams {
    gateway_name?: string;
    status?: 'ACTIVE' | 'INACTIVE' | 'MAINTENANCE';
    api_mode?: 'production' | 'sandbox';
    webhook_enabled?: boolean;
    required_fields?: string;
    optional_fields?: string;
    field_descriptions?: string;
    // Minimal payment_options - only option_id, display_name, icon_url
    payment_options?: PaymentOptionInput[];
    // Minimal limits - only currency, min_amount, max_amount, daily_limit
    limits?: PaymentGatewayLimitsInput[];
}

// PATCH response
export interface UpdateGatewayResponse {
    success: boolean;
    message: string;
    timestamp: number;
    request_id: string;
}

// GET /payment/gateways response
export interface GatewaysResponse {
    gateways: PaymentGateway[];
    page: number;
    page_size: number;
    total_count: number;
    total_pages: number;
    timestamp: number;
    request_id: string;
}

// Fetch params
export interface FetchGatewaysParams {
    page?: number;
    page_size?: number;
    status?: 'active' | 'inactive' | 'maintenance' | 'ACTIVE' | 'INACTIVE' | 'MAINTENANCE';
    provider?: string;
    currency?: string;
    type?: 'fiat' | 'crypto' | 'FIAT' | 'CRYPTO';
    search?: string;
}

// Helper functions to parse the string fields
export function parseCommaSeparatedFields(fields?: string): string[] {
    if (!fields) return [];
    return fields
        .split(',')
        .map((f) => f.trim())
        .filter(Boolean);
}

export function parseFieldDescriptions(descriptions?: string): Record<string, string> {
    if (!descriptions) return {};
    const result: Record<string, string> = {};
    descriptions.split('\n').forEach((line) => {
        const colonIndex = line.indexOf(':');
        if (colonIndex > 0) {
            const key = line.substring(0, colonIndex).trim();
            const value = line.substring(colonIndex + 1).trim();
            if (key) result[key] = value;
        }
    });
    return result;
}

// GatewayConfiguration - ONLY for parsing GET responses
// DO NOT send this in POST/PATCH requests - backend will reject it
// For requests, use flat fields: api_mode, webhook_enabled, required_fields, etc.
export interface GatewayConfiguration {
    api_mode: 'production' | 'sandbox';
    webhook_enabled: boolean;
    required_fields: string[];
    optional_fields: string[];
    field_descriptions: Record<string, string>;
}

// Extended type with configuration details (for displaying in UI)
// Note: configuration is from GET response only, don't send in POST/PATCH
export interface PaymentGatewayDetail extends PaymentGateway {
    adapter_class: string;
    payment_options?: PaymentOption[];
    configuration?: GatewayConfiguration;
}

// ============================================
// Bank Types (Global Bank Registry)
// ============================================

// Bank currency entry - banks can support multiple currencies
export interface BankCurrency {
    bank_currency_id: string;
    currency: string;
    country: string;
    status: 'active' | 'inactive' | 'ACTIVE' | 'INACTIVE';
}

// Bank as returned by GET /payment/banks
export interface Bank {
    bank_id: string;
    bank_code: string;
    bank_name: string;
    logo_url: string;
    status: 'active' | 'inactive' | 'deleted' | 'ACTIVE' | 'INACTIVE' | 'DELETED';
    currencies: BankCurrency[];
    created_at?: number;
    updated_at?: number;
}

// Alias for backwards compatibility
export type GlobalBank = Bank;

export interface FetchBanksParams {
    page?: number;
    page_size?: number;
    country?: string;
    currency?: string;
    status?: 'active' | 'inactive' | 'ACTIVE' | 'INACTIVE';
    search?: string;
}

export interface BanksResponse {
    banks: Bank[];
    page: number;
    page_size: number;
    total_count: number;
    total_pages: number;
    timestamp: number;
    request_id: string;
}

export interface CreateBankParams {
    bank_code: string;
    bank_name: string;
    country: string;
    currency: string;
    logo_url?: string;
}

export interface UpdateBankParams {
    bank_name?: string;
    status?: 'ACTIVE' | 'INACTIVE';
    logo_url?: string;
}

export interface CreateBankResponse {
    message: string;
    timestamp: number;
    request_id: string;
}

export interface UpdateBankResponse {
    success: boolean;
    message: string;
    timestamp: number;
    request_id: string;
}

export interface DeleteBankResponse {
    message: string;
    timestamp: number;
    request_id: string;
}

// ============================================
// Merchant Account Types
// ============================================

export interface MerchantBankAccount {
    account_id: string;
    bank_id: string;
    bank_code: string;
    bank_name: string;
    account_number: string;
    account_name: string;
    type: 'deposit' | 'withdrawal';
    currency: string;
    status: 'active' | 'closed' | 'capped';
    daily_limit: number;
    daily_deposited: number;
    monthly_limit: number;
    monthly_deposited: number;
    qr_code?: {
        enabled: boolean;
        qr_url?: string;
    };
    created_at: number;
    updated_at: number;
}

export interface MerchantAccountsResponse {
    accounts: MerchantBankAccount[];
    page: number;
    page_size: number;
    total_count: number;
    total_pages: number;
    timestamp: number;
    request_id: string;
}

export interface CreateMerchantAccountParams {
    bank_id: string;
    account_number: string;
    account_name: string;
    type: 'deposit' | 'withdrawal' | 'DEPOSIT' | 'WITHDRAWAL';
    daily_limit: number;
    monthly_limit: number;
    qr_enabled?: boolean;
    qr_image_url?: string;
}

export interface UpdateMerchantAccountParams {
    status?: 'active' | 'closed' | 'capped' | 'ACTIVE' | 'CLOSED' | 'CAPPED';
    account_name?: string;
    account_number?: string;
    bank_id?: string;
    type?: 'deposit' | 'withdrawal' | 'DEPOSIT' | 'WITHDRAWAL';
    daily_limit?: number;
    monthly_limit?: number;
    qr_enabled?: boolean;
    qr_image_url?: string;
}

// ============================================
// Gateway Configuration Types (Tenant-specific)
// ============================================

export interface TenantGatewayConfig {
    config_id: string;
    is_enabled: boolean;
    credentials_configured: boolean;
    limits?: {
        min_amount: number;
        max_amount: number;
    };
    display_order: number;
    last_updated: number;
}

export interface GatewayWithConfig {
    gateway_id: string;
    gateway_code: string;
    gateway_name: string;
    provider: string;
    adapter_class?: string;
    type: 'FIAT' | 'CRYPTO' | 'fiat' | 'crypto';
    flow_type?: 'QR_PAY' | 'BANK_TRANSFER';
    currencies?: string[];
    logo_url: string;
    api_mode?: 'production' | 'sandbox';
    webhook_enabled?: boolean;
    // Comma-separated strings from backend
    required_fields?: string;
    optional_fields?: string;
    // Newline-separated "key: description" pairs
    field_descriptions?: string;
    payment_options?: PaymentOption[];
    gateway_limits?: PaymentGatewayLimits[];
    tenant_config: TenantGatewayConfig | null;
}

export interface GatewayConfigsResponse {
    gateway_configs: GatewayWithConfig[];
    page: number;
    page_size: number;
    total_count: number;
    total_pages: number;
    timestamp: number;
    request_id: string;
}

export interface ConfigureGatewayParams {
    is_enabled: boolean;
    // Credentials are sent as flat top-level properties (not nested)
    // Only send required credential fields, not optional ones
    [key: string]: string | number | boolean | ConfigureGatewayLimits[] | string[] | undefined;
    limits?: ConfigureGatewayLimits[];
    display_order?: number;
    selected_options?: string[];
}

export interface ConfigureGatewayLimits {
    currency: string;
    min_amount: number;
    max_amount: number;
    daily_limit?: number;
}

// ============================================
// Bank Book Types
// ============================================

export interface BankAccount {
    account_id: string;
    account_name: string;
    account_type: 'bank' | 'gateway';
    currency: string;
    current_balance: number;
    status?: 'active' | 'inactive';
    logo_url?: string | null;
    bank_name?: string;
    gateway_name?: string;
}

export interface BankBookEntry {
    transaction_id: string;
    reference_id: string;
    reference?: string; // Alias for reference_id
    transaction_type: 'DEPOSIT' | 'WITHDRAWAL' | 'FEE' | 'REFUND' | 'BONUS' | 'ADJUSTMENT';
    description: string;
    debit: number;
    credit: number;
    balance: number;
    currency: string;
    reconciled: boolean;
    created_at: number;
    updated_at: number;
    date?: number; // Alias for created_at
    account_id?: string;
    account_type?: 'bank' | 'gateway';
}

export interface BankBookFilters {
    startDate: number;
    endDate: number;
    accountId: string;
    accountType: 'bank' | 'gateway';
    transactionType?: string;
    currency?: string;
    reference?: string;
    page: number;
    pageSize: number;
    sortBy: string;
    sortOrder: 'asc' | 'desc';
}

export interface BankAccountFilters {
    currency?: string;
    status?: string;
    type?: string;
}

export interface BankBookSummaryFilters {
    period: string;
    startDate?: number;
    endDate?: number;
    account_id?: string;
    currency?: string;
}

export interface ReconcileRequest {
    transaction_ids: string[];
    reconciliation_notes?: string;
}

export interface BankBookResponse {
    transactions: BankBookEntry[];
    account_info: {
        account_id: string;
        account_name: string;
        account_type: string;
        currency: string;
    };
    statement_period: {
        start_date: number;
        end_date: number;
    };
    summary: {
        opening_balance: number;
        total_debit: number;
        total_credit: number;
        closing_balance: number;
    };
    page: number;
    page_size: number;
    total_count: number;
    total_pages: number;
    timestamp: number;
    request_id: string;
}

export interface BankAccountsResponse {
    accounts: BankAccount[];
    timestamp: number;
    request_id: string;
}

export interface BankBookSummaryAccount {
    account_id: string;
    bank_name: string;
    currency: string;
    opening_balance: number;
    closing_balance: number;
    total_debit: number;
    total_credit: number;
    transaction_count: number;
    reconciliation: {
        reconciled: number;
        unreconciled: number;
        disputed: number;
    };
}

export interface BankBookSummary {
    accounts: BankBookSummaryAccount[];
    period: {
        start_date: number;
        end_date: number;
        period_type: string;
    };
    reconciliation_status: {
        total_entries: number;
        reconciled: number;
        unreconciled: number;
        disputed: number;
        coverage_percentage: number;
    };
    timestamp: number;
    request_id: string;
}

export interface ReconciliationResponse {
    message: string;
    reconciled_count: number;
    failed_entries: Array<{
        transaction_id: string;
        reason: string;
    }>;
    timestamp: number;
    request_id: string;
}

// ============================================
// Deposit Types
// ============================================

export interface Deposit {
    deposit_id: string;
    user_id: string;
    username: string;
    user_tags: string[];
    amount: number;
    currency: string;
    status: 'pending' | 'approved' | 'rejected' | 'processing' | 'completed' | 'failed';
    checking: boolean;
    deposit_type: 'manual' | 'gateway' | 'crypto';
    has_bonus: boolean;
    created_at: number;
}

export interface DepositUser {
    user_id: string;
    username: string;
    email: string;
    phone_number: string;
    tags: string[];
    kyc_status: string;
    risk_score: number;
    registered_at: number;
}

export interface DepositGateway {
    gateway_id: string;
    gateway_name: string;
    provider: string;
    type: string;
}

export interface DepositBankAccount {
    account_id: string;
    bank_name: string;
    account_number: string;
    account_name: string;
    branch?: string;
}

export interface DepositPromotionDetails {
    promotion_id: string;
    promotion_name: string;
    bonus_type: string;
    bonus_amount: number;
    total_locked?: number;
    turnover_multiplier: number;
    turnover_required: number;
    expiry_days: number;
    games_allowed?: string[];
}

export interface DepositAffiliate {
    username?: string;
    code?: string;
    commission_percentage?: number;
}

export interface DepositDeviceInfo {
    device_id: string;
    device_name: string;
    browser_fingerprint: string;
    user_agent: string;
}

export interface DepositIpLocation {
    country: string;
    city: string;
    is_vpn: boolean;
}

export interface DepositApprovalHistory {
    action: string;
    status: string;
    performed_by: string;
    performed_at: number;
    remark?: string;
    device_info?: {
        device_id?: string;
        ip_address?: string;
    };
}

export interface DetailedDeposit {
    deposit_id: string;
    user: DepositUser;
    amount: number;
    currency: string;
    status: string;
    checking: boolean;
    deposit_type: string;
    gateway?: DepositGateway;
    bank_account?: DepositBankAccount;
    promotion_details?: DepositPromotionDetails;
    reference_number: string;
    receipt_url?: string;
    remark?: string;
    affiliate?: DepositAffiliate;
    device_info: DepositDeviceInfo;
    ip_address: string;
    ip_location: DepositIpLocation;
    approval_history: DepositApprovalHistory[];
    created_at: number;
    updated_at: number;
    approved_by?: string;
    approved_at?: number;
    rejected_by?: string;
    rejected_at?: number;
    rejection_reason?: string;
}

export interface DepositsResponse {
    deposits: Deposit[];
    summary: {
        total_amount: number;
        completed_count: number;
        completed_amount: number;
    };
    page: number;
    page_size: number;
    total_count: number;
    total_pages: number;
    timestamp: number;
    request_id: string;
}

export interface CreateDepositParams {
    user_id: string;
    amount: number;
    currency: string;
    remark: string;
    bonus_code?: string;
}

export interface CreateDepositResponse {
    deposit_id: string;
    message: string;
    timestamp: number;
    request_id: string;
}

export interface UpdateDepositParams {
    status?: 'approved' | 'rejected';
    checking?: boolean;
    remark?: string;
    rejection_reason?: string;
}

export interface UpdateDepositResponse {
    success: boolean;
    message: string;
    timestamp: number;
    request_id: string;
}

export interface FetchDepositsParams {
    page?: number;
    page_size?: number;
    status?: 'pending' | 'approved' | 'rejected' | 'processing' | 'completed' | 'failed';
    checking?: boolean;
    date_from?: number;
    date_to?: number;
    search?: string;
    search_username?: string;
    search_user_id?: string;
    search_reference?: string;
    search_device_id?: string;
    search_ip?: string;
    search_affiliate?: string;
    search_approved_by?: string;
    search_bank_account?: string;
    user_id?: string;
    affiliate_code?: string;
    gateway_id?: string;
    currency?: string;
    deposit_type?: 'manual' | 'gateway' | 'crypto';
    sort_by?: 'created_at' | 'amount' | 'status';
    sort_order?: 'asc' | 'desc';
}

// ============================================
// Withdrawal Types
// ============================================

export interface Withdrawal {
    withdrawal_id: string;
    user_id: string;
    username: string;
    user_tags: string[];
    amount: number;
    currency: string;
    status: 'pending' | 'approved' | 'rejected' | 'processing' | 'completed' | 'failed';
    checking: boolean;
    withdrawal_type: 'manual' | 'gateway' | 'crypto';
    affiliate_code?: string;
    created_at: number;
}

export interface WithdrawalUser {
    user_id: string;
    username: string;
    email: string;
    phone_number: string;
    tags: string[];
    kyc_status: string;
    risk_score: number;
    registered_at: number;
    total_deposits: number;
    total_withdrawals: number;
}

export interface WithdrawalGateway {
    gateway_id: string;
    gateway_name: string;
    provider: string;
    processing_time?: string;
}

export interface WithdrawalBankAccount {
    account_id: string;
    bank_name: string;
    account_number: string;
    account_name: string;
}

export interface WithdrawalPromotionHistory {
    promotion_id: string;
    promotion_name: string;
    claim_date: number;
    bonus_amount: number;
    turnover_required: number;
    turnover_completed: number;
    status: 'active' | 'completed' | 'expired' | 'cancelled';
    expiry_date: number;
}

export interface WithdrawalAffiliate {
    affiliate_id: string;
    code: string;
    username: string;
}

export interface WithdrawalDeviceInfo {
    device_id: string;
    device_name: string;
    browser_fingerprint: string;
    user_agent: string;
}

export interface WithdrawalIpLocation {
    country: string;
    city: string;
    is_vpn: boolean;
}

export interface WithdrawalApprovalHistory {
    action: string;
    status: string;
    performed_by: string;
    performed_at: number;
    remark?: string;
    device_info?: {
        device_id?: string;
        ip_address?: string;
    };
}

export interface DetailedWithdrawal {
    withdrawal_id: string;
    user: WithdrawalUser;
    amount: number;
    currency: string;
    status: string;
    checking: boolean;
    withdrawal_type: string;
    gateway?: WithdrawalGateway | null;
    user_bank_account?: WithdrawalBankAccount;
    promotion_history?: WithdrawalPromotionHistory[];
    reference_number: string;
    external_reference?: string;
    remark?: string;
    affiliate?: WithdrawalAffiliate;
    device_info: WithdrawalDeviceInfo;
    ip_address: string;
    ip_location: WithdrawalIpLocation;
    approval_history: WithdrawalApprovalHistory[];
    created_at: number;
    updated_at: number;
    approved_by?: string;
    approved_at?: number;
    rejected_by?: string;
    rejected_at?: number;
    rejection_reason?: string;
    completed_at?: number;
}

export interface WithdrawalsResponse {
    withdrawals: Withdrawal[];
    summary: {
        total_amount: number;
        completed_count: number;
        completed_amount: number;
    };
    page: number;
    page_size: number;
    total_count: number;
    total_pages: number;
    timestamp: number;
    request_id: string;
}

export interface CreateWithdrawalParams {
    user_id: string;
    amount: number;
    currency: string;
    merchant_account_id: string;
    remark: string;
}

export interface CreateWithdrawalResponse {
    message: string;
    timestamp: number;
    request_id: string;
}

export interface UpdateWithdrawalParams {
    status?: 'approved' | 'rejected' | 'processing' | 'completed';
    checking?: boolean;
    remark?: string;
    rejection_reason?: string;
    transaction_reference?: string;
    merchant_account_id?: string;
}

export interface UpdateWithdrawalResponse {
    success: boolean;
    message: string;
    timestamp: number;
    request_id: string;
}

export interface FetchWithdrawalsParams {
    page?: number;
    page_size?: number;
    status?: 'pending' | 'approved' | 'rejected' | 'processing' | 'completed' | 'failed';
    checking?: boolean;
    date_from?: number;
    date_to?: number;
    search?: string;
    search_username?: string;
    search_user_id?: string;
    search_reference?: string;
    search_device_id?: string;
    search_ip?: string;
    search_affiliate?: string;
    search_approved_by?: string;
    search_bank_account?: string;
    search_risk_flags?: string;
    user_id?: string;
    affiliate_code?: string;
    currency?: string;
    reference_number?: string;
    sort_by?: 'created_at' | 'amount' | 'status' | 'risk_score';
    sort_order?: 'asc' | 'desc';
}

// ============================================
// Notification Template Types
// ============================================

export interface NotificationTemplateResponse {
    template_id: string;
    template_code: string;
    template_name: string;
    event_type: string;
    channel: string;
    language: string;
    subject: string;
    content: string;
    variables: string[];
    is_active: boolean;
    priority: number;
    created_at: number;
    updated_at: number;
    created_by: string;
    updated_by?: string;
}

export interface EventTypeInfo {
    event_type: string;
    description: string;
    category?: string;
    variables?: string[];
    channels?: string[];
    created_at?: number;
    updated_at?: number;
}

export interface VariableInfo {
    name: string;
    type?: string;
    description?: string;
    example?: string;
    category?: string;
}

export interface CreateTemplateParams {
    template_code: string;
    template_name: string;
    event_type: string;
    channel: string;
    language: string;
    subject?: string;
    content: string;
    variables: string[];
    is_active?: boolean;
    priority?: number;
}

export interface UpdateTemplateParams {
    template_name?: string;
    subject?: string;
    content?: string;
    variables?: string[];
    is_active?: boolean;
    priority?: number;
}

export interface FetchNotificationTemplatesParams {
    tenantId?: string;
    event_type?: string;
    channel?: string;
    language?: string;
    is_active?: boolean;
    search?: string;
    page?: number;
    page_size?: number;
}

export interface NotificationTemplatesResponse {
    notifications: NotificationTemplateResponse[];
    page: number;
    page_size: number;
    total_count: number;
    total_pages: number;
    timestamp: number;
    request_id: string;
}

export interface EventTypesResponse {
    event_types: EventTypeInfo[];
    timestamp: number;
    request_id?: string;
}

export interface TemplateVariablesResponse {
    event_type: string;
    variables: VariableInfo[];
    timestamp: number;
    request_id: string;
}

export interface CreateTemplateApiResponse {
    template_id: string;
    template_code?: string;
    created_at: number;
    timestamp: number;
    request_id: string;
}

export interface UpdateTemplateApiResponse {
    message: string;
    timestamp: number;
    request_id: string;
}

export interface DeleteTemplateApiResponse {
    message: string;
    timestamp: number;
    request_id: string;
}

// ============================================
// Payment Config Types (Tenant Settings)
// ============================================

export interface CurrencyConfig {
    min_amount: number;
    max_amount: number;
    daily_limit: number;
    auto_approval_threshold: number;
}

export interface DepositConfig {
    auto_approval_enabled: boolean;
    [currency: string]: CurrencyConfig | boolean;
}

export interface WithdrawalCurrencyConfig extends CurrencyConfig {
    require_kyc_above: number;
}

export interface WithdrawalConfig {
    auto_approval_enabled: boolean;
    [currency: string]: WithdrawalCurrencyConfig | boolean;
}

export interface DepositConfigResponse {
    tenant_id: string;
    deposit_config: DepositConfig;
    last_updated: number;
    updated_by: string;
    timestamp: number;
    request_id: string;
}

export interface WithdrawalConfigResponse {
    tenant_id: string;
    withdrawal_config: WithdrawalConfig;
    last_updated: number;
    updated_by: string;
    timestamp: number;
    request_id: string;
}

export interface DepositConfigUpdateRequest {
    auto_approval_enabled?: boolean;
    [currency: string]: CurrencyConfig | boolean | undefined;
}

export interface WithdrawalConfigUpdateRequest {
    auto_approval_enabled?: boolean;
    [currency: string]: WithdrawalCurrencyConfig | boolean | undefined;
}

export interface ConfigUpdateResponse {
    tenant_id: string;
    deposit_config?: DepositConfig;
    withdrawal_config?: WithdrawalConfig;
    message: string;
    timestamp: number;
    request_id: string;
}

// Legacy PaymentConfig format (combined deposit/withdrawal)
export interface PaymentConfig {
    deposit: {
        min_amount: Record<string, number>;
        max_amount: Record<string, number>;
        daily_limit: Record<string, number>;
        auto_approval: {
            enabled: boolean;
            threshold: Record<string, number>;
        };
    };
    withdrawal: {
        min_amount: Record<string, number>;
        max_amount: Record<string, number>;
        daily_limit: Record<string, number>;
        require_kyc_above: Record<string, number>;
        auto_approval: {
            enabled: boolean;
            threshold: Record<string, number>;
        };
    };
}

export interface PaymentConfigResponse {
    tenant_id: string;
    tenant_name: string;
    parent_tenant_id: string | null;
    payment_config: PaymentConfig;
    last_updated: number;
    updated_by: string;
    timestamp: number;
    request_id: string;
}

export interface PaymentConfigUpdateRequest {
    deposit?: {
        min_amount?: Record<string, number>;
        max_amount?: Record<string, number>;
        daily_limit?: Record<string, number>;
        auto_approval?: {
            enabled?: boolean;
            threshold?: Record<string, number>;
        };
    };
    withdrawal?: {
        min_amount?: Record<string, number>;
        max_amount?: Record<string, number>;
        daily_limit?: Record<string, number>;
        require_kyc_above?: Record<string, number>;
        auto_approval?: {
            enabled?: boolean;
            threshold?: Record<string, number>;
        };
    };
}

export interface PaymentConfigUpdateResponse {
    success: boolean;
    message: string;
    timestamp: number;
    request_id: string;
}

// Quick Deposit Config Types
export interface QuickDepositConfig {
    tenant_quick_deposit_config_id: string;
    currency_id: string;
    amounts: number[];
    updated_at?: number;
    updated_by?: string;
}

export interface QuickDepositsResponse {
    tenant_id: string;
    configurations: QuickDepositConfig[];
    timestamp: number;
    request_id: string;
}

export interface UpdateQuickDepositResponse {
    tenant_quick_deposit_config_id: string;
    tenant_id: string;
    currency_id: string;
    amounts: number[];
    message: string;
    timestamp: number;
    request_id: string;
}

// Payment Types Config (Accept Fiat/Crypto)
export interface PaymentTypesResponse {
    tenant_id: string;
    accepts_fiat: boolean;
    accepts_crypto: boolean;
    quick_deposit_enabled: boolean;
    last_updated: number;
    updated_by: string;
    timestamp: number;
    request_id: string;
}

export interface PaymentTypesUpdateRequest {
    accepts_fiat?: boolean;
    accepts_crypto?: boolean;
}

export interface PaymentTypesUpdateResponse {
    tenant_id: string;
    accepts_fiat: boolean;
    accepts_crypto: boolean;
    message: string;
    timestamp: number;
    request_id: string;
}

// ============================================
// Common Response Types
// ============================================

export interface ApiSuccessResponse {
    success?: boolean;
    message: string;
    timestamp: number;
    request_id: string;
}

export interface ApiErrorResponse {
    statusCode: number;
    timestamp: string;
    path: string;
    method: string;
    message:
        | {
              message: string;
              error: string;
              statusCode: number;
          }
        | string;
    error_code?: string;
}
