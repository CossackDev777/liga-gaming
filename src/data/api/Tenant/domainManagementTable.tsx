import { DomainFilterState } from '@/components/Sheet/domainManagement/domainFilterPanel';
import { TENANT_API_BASE_URL } from '@/lib/config';
import Fetch from '@/lib/api';
import {
    DomainDataType,
    DomainPostResponse,
    DomainPostNoCloudflareResponse,
    DomainPutResponse,
    DomainManagementTableDataType,
} from '@/types/domainTypes';

interface FetchDomainParams {
    tenantId: string;
    page?: number;
    pageSize?: number;
    status?: string;
    type?: string;
    search?: string;
    filters?: DomainFilterState;
}

export async function fetchDomainData({
    tenantId,
    page = 1,
    pageSize = 10,
    status,
    type,
    search,
    filters,
}: FetchDomainParams) {
    const query = new URLSearchParams({
        page: String(page),
        page_size: String(pageSize),
    });

    if (status) query.append('status', status);
    if (type) query.append('type', type);
    if (search) query.append('search', search);

    if (filters) {
        const selectedStatuses = Object.entries(filters.status)
            .filter(([, checked]) => checked)
            .map(([status]) => status.toUpperCase());

        if (selectedStatuses.length > 0) {
            query.append('status', selectedStatuses.join(','));
        }
    }

    const url = `${TENANT_API_BASE_URL}/tenants/${tenantId}/domains?${query.toString()}`;

    const data = await Fetch.get<{
        items: DomainManagementTableDataType[];
        total_count: number;
        total_pages: number;
        page: number;
    }>(url, {
        credentials: 'include',
    });

    return {
        items: data.items.map((item) => ({
<<<<<<< HEAD
            id: item.id,
=======
            domain_id: item.domain_id,
>>>>>>> f8310febede7bbc14f2fae096ddc740a8afb8d58
            domain: item.domain,
            type: item.type,
            code: item.default_affiliate_code ?? '-',
            redirect: item.redirect_url ?? '-',
            countries: item.allowed_countries?.length > 0 ? item.allowed_countries : ['All'],
            ns1: item.cloudflare_ns?.[0] ?? '-',
            ns2: item.cloudflare_ns?.[1] ?? '-',
            status: item.status === 'active' ? 'Active' : 'Inactive',
            addedAt: new Date(item.added_at * 1000).toLocaleDateString(),
        })),
        total_count: data.total_count,
        totalPages: data.total_pages,
        currentPage: data.page,
    };
}

export async function fetchDomainTypes(tenantId: string): Promise<string[]> {
<<<<<<< HEAD
    const url = `${TENANT_API_BASE_URL}/tenants/${tenantId}/domains?page=1&page_size=100`;

    const data = await Fetch.get<{ items: DomainItem[] }>(url, {
        credentials: 'include',
    });

=======
    const url = `${TENANT_API_BASE_URL}/tenants/${tenantId}/domains?page=1&page_size=10`;

    const data = await Fetch.get<{
        items: DomainManagementTableDataType[];
        total_count: number;
        total_pages: number;
        page: number;
    }>(url, {
        credentials: 'include',
    });
>>>>>>> f8310febede7bbc14f2fae096ddc740a8afb8d58
    return Array.from(new Set(data.items.map((item) => item.type)));
}

export async function fetchDomainDetail(tenantId: string, domainId: string) {
    try {
        const url = `${TENANT_API_BASE_URL}/tenants/${tenantId}/domains/${domainId}`;
        return await Fetch.get(url, { credentials: 'include' });
    } catch (error) {
        console.error(error);
        alert('Could not fetch domain data.');
        return null;
    }
}

export async function handleDelete(domain: string, tenantId: string): Promise<boolean> {
    try {
        const url = `${TENANT_API_BASE_URL}/tenants/${tenantId}/domains/${domain}`;

        const data = await Fetch.delete<{ status: string }>(url, {
            credentials: 'include',
        });
<<<<<<< HEAD

        return data.status === 'deleted';
    } catch (error) {
        console.error(error);
=======
        return data.status === 'removed';
    } catch (error) {
        console.error('delete error msg: ', error);
>>>>>>> f8310febede7bbc14f2fae096ddc740a8afb8d58
        alert('Failed to delete domain.');
        return false;
    }
}

export function isDomainPostResponse(
    data: DomainPostResponse | DomainPostNoCloudflareResponse | DomainPutResponse | undefined,
): data is DomainPostResponse {
    return !!data && 'dns_status' in data;
}

export async function submitDomain(
    mode: 'add' | 'edit',
    tenantId: string,
    payload: DomainDataType,
): Promise<{
    success: boolean;
    data?: DomainPostResponse | DomainPostNoCloudflareResponse | DomainPutResponse;
    error?: string;
}> {
    try {
        const url =
            mode === 'edit'
<<<<<<< HEAD
                ? `${TENANT_API_BASE_URL}/tenants/${tenantId}/domains/${payload.id}`
                : `${TENANT_API_BASE_URL}/tenants/${tenantId}/domains`;

        const data =
            mode === 'edit'
                ? await Fetch.put<DomainDataType, DomainPutResponse>(url, {
                      body: payload,
                      credentials: 'include',
                  })
                : await Fetch.post<
                      DomainDataType,
                      DomainPostResponse | DomainPostNoCloudflareResponse
                  >(url, {
                      body: payload,
                      credentials: 'include',
                  });

=======
                ? `${TENANT_API_BASE_URL}/tenants/${tenantId}/domains/${payload.domain_id}/settings`
                : `${TENANT_API_BASE_URL}/tenants/${tenantId}/domains`;

        let data;

        if (mode === 'edit') {
            const e_body: DomainDataType = {
                domain: payload.domain,
                type: payload.type,
                cloudflare_account_id: payload.cloudflare_account_id,
                default_affiliate_code: payload.default_affiliate_code,
                redirect_url: payload.redirect_url,
                allowed_countries: payload.allowed_countries,
            };

            data = await Fetch.put<DomainDataType, DomainPutResponse>(url, {
                body: e_body,
                credentials: 'include',
            });
        } else {
            data = await Fetch.post<
                DomainDataType,
                DomainPostResponse | DomainPostNoCloudflareResponse
            >(url, {
                body: payload,
                credentials: 'include',
            });
        }

>>>>>>> f8310febede7bbc14f2fae096ddc740a8afb8d58
        return { success: true, data };
    } catch (error) {
        console.error('Submit domain failed:', error);
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error occurred',
        };
    }
}
