export enum BlacklistActionRestriction {
    REGISTRATION = 'registration',
    LOGIN = 'login',
    DEPOSIT = 'deposit',
    WITHDRAW = 'withdraw',
}

export interface BlacklistEntryCreator {
    user_id: string;
    user_name: string;
}

export interface BlacklistEntry {
    blacklist_entry_id: string;
    tenant_id: string;
    ip_address: string;
    device_id: string;
    browser_fingerprint: string;
    phone_number: string;
    email_address: string;
    bank_account_name?: string;
    bank_account_number?: string;
    action_restrictions: BlacklistActionRestriction[];
    remarks?: string;
    created: BlacklistEntryCreator;
    created_at: number;
    updated_at: number;
}

export interface CreateBlacklistEntryRequest {
    ip_address: string;
    device_id: string;
    browser_fingerprint: string;
    phone_number: string;
    email_address: string;
    bank_account_name?: string;
    bank_account_number?: string;
    action_restrictions: BlacklistActionRestriction[];
    remarks?: string;
}

export interface BlacklistEntryResponse {
    entry: BlacklistEntry;
}

export interface GetBlacklistEntryRequest {
    blacklist_entry_id: string;
}

export interface UpdateBlacklistEntryRequest {
    blacklist_entry_id: string;
    phone_number?: string;
    email_address?: string;
    browser_fingerprint?: string;
    device_id?: string;
    ip_address?: string;
    bank_account_name?: string;
    bank_account_number?: string;
    action_restrictions?: BlacklistActionRestriction[];
    remarks?: string;
}

export interface DeleteBlacklistEntryRequest {
    blacklist_entry_id: string;
}

export interface ListBlacklistEntriesRequest {
    page: number;
    page_size: number;
    search_term?: string;
}

export interface ListBlacklistEntriesResponse {
    data: BlacklistEntry[];
    total_count: number;
    page: number;
    page_size: number;
}

export interface Blacklist {
    blacklistId: string;
    tenantId: string;
    userName?: string;
    phoneNumber?: string;
    emailAddress?: string;
    browserFingerprint?: string;
    deviceId?: string;
    ipAddress?: string;
    bankAccountName?: string;
    bankAccountNumber?: string;
    actionRestrictions: BlacklistActionRestriction[];
    remarks?: string;
    operator: string;
    createdAt: number;
    updatedAt: number;
}

export interface GetBlacklistsParams {
    page?: number;
    page_size?: number;
    search_term?: string;
}

export type GetBlacklistsResponse = ListBlacklistEntriesResponse;

export type CreateBlacklistParams = CreateBlacklistEntryRequest;

export type UpdateBlacklistParams = Omit<UpdateBlacklistEntryRequest, 'blacklist_entry_id'>;

export type CreateBlacklistResponse = BlacklistEntryResponse;

export interface BlacklistFilterState {
    searchTerm?: string;
    actionRestrictions?: Record<string, boolean>;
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

export interface BlacklistFilterPanelProps {
    isOpen: boolean;
    setIsOpen: (open: boolean) => void;
    onFiltersChange: (filters: BlacklistFilterState) => void;
    currentFilters: BlacklistFilterState;
}

export interface BlacklistManagementTableProps {
    isLoading: boolean;
    currentPage?: number;
    totalCount?: number;
    rowsPerPage?: number;
    onPageChange?: (page: number, pageSize: number) => void;
    onEdit?: (blacklist: Blacklist) => void;
    onDelete?: (blacklistId: string) => void;
    blacklists: Blacklist[];
}
