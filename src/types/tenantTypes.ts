// import { Password } from "primereact/password";

export interface TenantDataType {
    id: string;
    root_admin_username: string;
    root_admin_password: string;
    timezone: string;
    nickname: string;
    accepted_currencies: Array<string>;
    tenantCode: string;
    ptTemplate: string;
    whitelistIp: Array<string>;
}
export interface TenantEditDataType {
    status: string;
    pt_template_id: string;
    timezone: string;
    accepted_currencies: Array<string>;
    theme_id: string;
    system_access: Record<string, boolean>;
    whitelisted_ips: Array<string>;
    root_admin_password: string;
}
export interface TenantAddDataType {
    tenantCode: string;
    name: string;
    root_admin_username: string;
    root_admin_password: string;
    accepted_currencies: Array<string>;
    whitelisted_ips: Array<string>;
    timezone: string;
    pt_template_id: string;
    theme_id: string;
}
export interface TenantType {
    items: TenantDataType[];
    total_count: number;
    page: number;
    page_size: number;
    total_pages: number;
    search?: string;
}
export interface PtTemplate {
    provider: string;
    provider_name: string;
    pt_percentage: number;
}
export interface FetchTenantParams {
    tenantId: string;
    page?: number;
    pageSize?: number;
    status?: string;
    search?: string;
}
export interface StatusModalState {
    isOpen: boolean;
    mode: string;
    username: string;
    password: string;
    statusModal: string;
}
export interface BalanceModalState {
    isOpen: boolean;
    loading: boolean;
    isDirty: boolean;
    balanceData: Balance;
}
export interface FilterState {
    searchTerm: string;
    usernameSort: 'asc' | 'desc' | null;
    registrationDate?: Date;
    lastLoginDate?: Date;
    currencies: Record<string, boolean>;
    accountStatus: Record<string, boolean>;
    referral: Record<string, boolean>;
    riskLevel: Record<string, boolean>;
}
export interface TenantConfigurationState {
    tenantId: string;
    isDirty: boolean;
    isOnBack: boolean;
}
export interface TenantModalState {
    isOpen: boolean;
    mode: 'add' | 'edit';
    loading?: boolean;
    isDirty?: boolean;
    error?: string | null;
    tenantData: TenantAddDataType;
}
export interface TenantManagementTableDataType {
    id: string;
    code: string;
    name: string;
    type: string;
    status: string;
    parent_name: string;
    pt_template_id: string;
    pt_template_name: string;
    balance_usd: number;
    created_at: number;
    updated_at: number;
}

export interface TenantFullInfoType {
    id: string;
    code: string;
    name: string;
    type: string;
    status: string;
    timezone: string;
    accepted_currencies: string[];
    pt_template: {
        id: string;
        name: string;
        description: string;
    };
    system_access: {
        promotion_enabled: boolean;
        vip_system_enabled: boolean;
        affiliate_enabled: boolean;
        achievement_enabled: boolean;
        rebate_enabled: boolean;
        cashback_enabled: boolean;
        referral_enabled: boolean;
    };
    theme: {
        id: string;
        name: string;
    };
    theme_id?: string;
    whitelisted_ips: string[];
    root_admin_username: string;
    resetPass?: string;
    created_at: number;
    updated_at: number;
}
export interface Balance {
    tenant_id: string;
    balances: {
        currency: string;
        balance: number;
    }[];
    total_usd_equivalent: number;
    recent_transactions: {
        items: {
            id: string;
            type: 'deposit' | 'withdraw';
            amount: number;
            currency: string;
            balance_after: number;
            description: string;
            performed_by: string;
            created_at: number;
        }[];
        page: number;
        page_size: number;
        total_count: number;
        total_pages: number;
    };
}
export interface TransferAmount {
    amount: number;
    currency: string;
}
export interface TenantManagementTableDataInterface {
    tenants: TenantManagementTableDataType[];
}
export interface SystemAccess {
    promotion_enabled: boolean;
    vip_system_enabled: boolean;
    affiliate_enabled: boolean;
    achievement_enabled: boolean;
    rebate_enabled: boolean;
    cashback_enabled: boolean;
    referral_enabled: boolean;
}
export interface PutSystemAccessResponse {
    tenant_id: string;
    system_access: SystemAccess;
    validation_warnings: string[];
    updated_at: number;
    updated_by: string;
}
export interface TenantEditResponse {
    success: boolean;
    message: string;
    tenant_id: string;
    tenant_code: string;
    fields_updated: string[];
    updated_at: number;
    updated_by: string;
}
export interface TenantAddResponse {
    id: string;
    code: string;
    name: string;
    type: string;
    status: string;
    parent_name: string;
    pt_template_id: string;
    pt_template_name: string;
    balance_usd: number;
    created_at: number;
    updated_at: number;
    root_admin_credentials: {
        username: string;
        password: string;
    };
}
