import { USER_API_BASE_URL } from '@/lib/config';
import Fetch from '@/lib/api';
import { Admin } from '@/data/mock/User/adminTableData';

export interface FetchAdminsParams {
    page?: number;
    page_size?: number;
    search?: string;
    status?: string;
    permission_template_id?: string;
    created_from?: number;
    created_to?: number;
    last_active_from?: number;
    sort_by?: string;
    sort_order?: 'asc' | 'desc';
    include_sessions?: boolean;
    include_balance?: boolean;
}

export interface CreateAdminParams {
    username: string;
    nickname: string;
    password: string;
    confirm_password: string;
    contact: {
        email?: string;
        phone?: string;
    };
    currency: string;
    permission_template_id: string;
    whitelist_ips?: string[];
    is_ip_whitelist_enabled?: boolean;
    require_2fa?: boolean;
    remarks?: string;
}

export interface UpdateAdminParams {
    adminId: string;
    nickname?: string;
    password?: string;
    contact?: {
        email?: string;
        phone?: string;
    };
    permission_template_id?: string;
    whitelist_ips?: string[];
    is_ip_whitelist_enabled?: boolean;
    status?: 'ACTIVE' | 'SUSPENDED';
    require_2fa?: boolean;
    remarks?: string;
}

export interface AdminsResponse {
    items: Admin[];
    total_count: number;
    page: number;
    page_size: number;
    total_pages: number;
}

export async function fetchAdmins({
    page = 1,
    page_size = 20,
    search,
    status,
    permission_template_id,
    created_from,
    created_to,
    last_active_from,
    sort_by,
    sort_order = 'desc',
    include_sessions = false,
    include_balance = true,
}: FetchAdminsParams): Promise<AdminsResponse> {
    const params = new URLSearchParams({
        page: page.toString(),
        page_size: page_size.toString(),
        sort_order,
        include_sessions: include_sessions.toString(),
        include_balance: include_balance.toString(),
    });

    if (search) params.append('search', search);
    if (status) params.append('status', status);
    if (permission_template_id) params.append('permission_template_id', permission_template_id);
    if (created_from) params.append('created_from', created_from.toString());
    if (created_to) params.append('created_to', created_to.toString());
    if (last_active_from) params.append('last_active_from', last_active_from.toString());
    if (sort_by) params.append('sort_by', sort_by);
    return await Fetch.get(`${USER_API_BASE_URL}/admins?${params.toString()}`);
}

export interface FetchAdminSessionsParams {
    adminId: string;
    include_expired?: boolean;
    limit?: number;
}

// Get detailed admin account information
export async function fetchAdminById(
    adminId: string,
    options?: {
        include_sessions?: boolean;
        include_activity?: boolean;
        include_audit?: boolean;
    },
) {
    const params = new URLSearchParams();
    if (options?.include_sessions) params.append('include_sessions', 'true');
    if (options?.include_activity) params.append('include_activity', 'true');
    if (options?.include_audit) params.append('include_audit', 'true');

    const queryString = params.toString();
    const url = `${USER_API_BASE_URL}/admins/${adminId}${queryString ? `?${queryString}` : ''}`;

    return await Fetch.get(url);
}

// Create sub-admin account
export async function createAdmin({
    username,
    nickname,
    password,
    confirm_password,
    contact,
    currency,
    permission_template_id,
    whitelist_ips,
    is_ip_whitelist_enabled = false,
    require_2fa = true,
    remarks,
}: CreateAdminParams): Promise<Admin> {
    return await Fetch.post(`${USER_API_BASE_URL}/admins`, {
        body: {
            username,
            nickname,
            password,
            confirm_password,
            contact,
            currency,
            permission_template_id,
            whitelist_ips,
            is_ip_whitelist_enabled,
            require_2fa,
            remarks,
        },
    });
}

export async function updateAdmin({ adminId, ...updates }: UpdateAdminParams): Promise<Admin> {
    return await Fetch.patch(`${USER_API_BASE_URL}/admins/${adminId}`, {
        body: updates,
    });
}

export async function fetchAdminSessions({
    adminId,
    include_expired = false,
    limit = 10,
}: FetchAdminSessionsParams) {
    const params = new URLSearchParams({
        include_expired: include_expired.toString(),
        limit: limit.toString(),
    });
    return await Fetch.get(`${USER_API_BASE_URL}/admins/${adminId}/sessions?${params.toString()}`);
}

export async function fetchPermissionTemplates() {
    return await Fetch.get(`${USER_API_BASE_URL}/permission_templates`);
}

export async function deleteAdmin(adminId: string) {
    return await Fetch.delete(`${USER_API_BASE_URL}/admins/${adminId}`);
}

export async function terminateAdminSession(adminId: string, sessionId: string): Promise<void> {
    return await Fetch.delete(`${USER_API_BASE_URL}/admins/${adminId}/sessions/${sessionId}`);
}
