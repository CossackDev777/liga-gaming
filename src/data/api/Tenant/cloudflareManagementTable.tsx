import { TENANT_API_BASE_URL } from '@/lib/config';
import Fetch from '@/lib/api';
<<<<<<< HEAD
=======
import { getTenantId } from '@/utils/authStorage';
>>>>>>> f8310febede7bbc14f2fae096ddc740a8afb8d58

export interface CloudflarePayload {
    api_token: string;
}

export interface CloudflareAddResponse {
    tenantId: string;
    api_token: string;
}

export interface CloudflareAccountItem {
    id: string;
    account_email: string;
    status: string;
    connected_at: number;
    last_sync: number;
    permissions_valid: boolean;
}

export interface FetchCloudflareParams {
    tenantId: string;
    page?: number;
    pageSize?: number;
    status?: string;
    type?: string;
    search?: string;
}

export interface Cloudflare {
    id: string;
    email: string;
    connected_at: string;
    last_sync: string;
    permissions_valid: boolean;
<<<<<<< HEAD
    status: 'Connected' | 'Disconnected';
=======
    status: 'ACTIVED' | 'INACTIVED';
>>>>>>> f8310febede7bbc14f2fae096ddc740a8afb8d58
}

export async function fetchCloudflareData({
    tenantId,
    page = 1,
    pageSize = 10,
    status,
    type,
    search,
}: FetchCloudflareParams) {
    const query = new URLSearchParams({
        page: String(page),
        page_size: String(pageSize),
    });

    if (status) query.append('status', status);
    if (type) query.append('type', type);
    if (search) query.append('search', search);

    const url = `${TENANT_API_BASE_URL}/tenants/${tenantId}/cloudflare/accounts?${query.toString()}`;
<<<<<<< HEAD

    const data = await Fetch.get<{
        items: CloudflareAccountItem[];
        total_count: number;
        total_pages: number;
        page: number;
    }>(url, {
        credentials: 'include',
    });
=======
>>>>>>> f8310febede7bbc14f2fae096ddc740a8afb8d58

    const data = await Fetch.get<{
        items: CloudflareAccountItem[];
        total_count: number;
        total_pages: number;
        page: number;
    }>(url, {
        credentials: 'include',
    });
    return {
        items: data.items.map((item) => ({
            id: item.id,
            email: item.account_email,
            connected_at: item.connected_at
                ? new Date(item.connected_at * 1000).toLocaleString()
                : '-',
            last_sync: item.last_sync ? new Date(item.last_sync * 1000).toLocaleString() : '-',
            permissions_valid: Boolean(item.permissions_valid),
            status: item.status?.toLowerCase() === 'connected' ? 'Connected' : 'Disconnected',
        })),
        total_count: data.total_count,
        totalPages: data.total_pages,
        currentPage: data.page,
    };
}

<<<<<<< HEAD
export async function fetchAllCloudflareAccounts(tenantId: string) {
    const url = `${TENANT_API_BASE_URL}/tenants/${tenantId}/cloudflare/accounts?page=1&page_size=100`;

    const data = await Fetch.get<{ items: CloudflareAccountItem[] }>(url, {
        credentials: 'include',
    });

    return data.items.map((account) => ({
=======
export async function fetchAllCloudflareAccounts() {
    const tenant_id = getTenantId();
    const url = `${TENANT_API_BASE_URL}/tenants/${tenant_id}/cloudflare/accounts?page=1&page_size=10`;

    const data = await Fetch.get<{ accounts: CloudflareAccountItem[] }>(url, {
        credentials: 'include',
    });
    return data.accounts.map((account) => ({
>>>>>>> f8310febede7bbc14f2fae096ddc740a8afb8d58
        id: account.id,
        email: account.account_email,
    }));
}

export async function fetchDomainDetail(tenantId: string, domain: string) {
    try {
        const url = `${TENANT_API_BASE_URL}/tenants/${tenantId}/domains/${domain}`;
        return await Fetch.get(url, { credentials: 'include' });
    } catch (error) {
        console.error(error);
        alert('Could not fetch domain data.');
        return null;
    }
}

export async function handleDelete(accountID: string, tenantId: string): Promise<boolean> {
    try {
        const url = `${TENANT_API_BASE_URL}/tenants/${tenantId}/cloudflare/accounts/${accountID}/disconnect`;

        const data = await Fetch.delete<{ status: string }>(url, {
            credentials: 'include',
        });

        return data.status === 'deleted';
    } catch (error) {
        console.error(error);
        alert('Failed to delete domain.');
        return false;
    }
}

export async function submitCloudflare(
    tenantId: string,
    payload: CloudflarePayload,
): Promise<{ success: boolean; data?: CloudflareAddResponse; error?: string }> {
    try {
        const url = `${TENANT_API_BASE_URL}/tenants/${tenantId}/cloudflare/connect`;

        const data = await Fetch.post<CloudflarePayload, CloudflareAddResponse>(url, {
            body: payload,
            credentials: 'include',
        });

        return { success: true, data };
    } catch (error) {
        console.error('Submit cloudflare failed:', error);
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error occurred',
        };
    }
}
