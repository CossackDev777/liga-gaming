import { TENANT_API_BASE_URL } from '@/lib/config';
import Fetch from '@/lib/api';

export interface ConfigurationLog {
    audit_id: string;
    tenant_id: string;
    action: string;
    old_value: Record<string, unknown>;
    new_value: Record<string, unknown>;
    admin_user_id: string;
    ip_address: string;
    user_agent: string;
    reason: string;
    timestamp: number;
}

export interface FetchConfigurationLogsParams {
    tenantId: string;
    page?: number;
    pageSize?: number;
    category?: string;
    action?: string | string[];
    startDate?: number;
    endDate?: number;
    adminUserId?: string;
    ipAddress?: string;
    userAgent?: string;
}

export interface ConfigurationLogsResponse {
    results: ConfigurationLog[];
    page: number;
    page_size: number;
    total_count: number;
    total_pages: number;
}

export async function fetchConfigurationLogs({
    tenantId,
    page = 1,
    pageSize = 10,
    category = 'configuration',
    action,
    startDate,
    endDate,
    adminUserId,
    ipAddress,
    userAgent,
}: FetchConfigurationLogsParams): Promise<ConfigurationLogsResponse> {
    const query = new URLSearchParams({
        page: String(page),
        page_size: String(pageSize),
        category: category,
    });

    if (action) {
        if (Array.isArray(action)) {
            query.append('action', action.join(','));
        } else {
            query.append('action', action);
        }
    }
    if (startDate) query.append('start_date', String(startDate));
    if (endDate) query.append('end_date', String(endDate));
    if (adminUserId) query.append('admin_user_id', adminUserId);
    if (ipAddress) query.append('ip_address', ipAddress);
    if (userAgent) query.append('user_agent', userAgent);

    const url = `${TENANT_API_BASE_URL}/tenants/${tenantId}/logs?${query.toString()}`;
    return Fetch.get(url, {
        credentials: 'include',
    });
}
