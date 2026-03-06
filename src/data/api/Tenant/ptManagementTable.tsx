import { TENANT_API_BASE_URL } from '@/lib/config';
import Fetch from '@/lib/api';
import {
    PtTemplateFullInfoType,
    FetchPtTemplateResult,
    FetchPtTemplateParams,
    PtTemplateConfigType,
    PtRequestType,
    Category,
    ProviderByCategory,
    ProvidersByCategoryResponse,
    PtManagementTableDataType,
    PtTemplateAddResponse,
    PtTemplateEditResponse,
} from '@/types/ptTypes';

export async function getPtTemplateById(tenantId: string): Promise<PtTemplateFullInfoType> {
    try {
        const url = `${TENANT_API_BASE_URL}/tenants/${tenantId}/pt-percentage`;
        return await Fetch.get(url, { credentials: 'include' });
    } catch (error) {
        console.error(error);
        throw new Error('Failed to get tenant by id');
    }
}

export async function fetchPtTemplateConfig(
    tenantId: string,
    templateId: string,
): Promise<PtTemplateConfigType[]> {
    try {
        const url = `${TENANT_API_BASE_URL}/tenants/${tenantId}/pt-templates/${templateId}`;
        return await Fetch.get(url, { credentials: 'include' });
    } catch (error) {
        console.error('Error fetching ptTemplate config:', error);
        throw new Error('Failed to fetch pt template');
    }
}

export async function fetchPtTemplateDetail(
    tenantId: string,
    templateId: string,
): Promise<PtManagementTableDataType> {
    try {
        const url = `${TENANT_API_BASE_URL}/tenants/${tenantId}/pt-templates/${templateId}`;
        return await Fetch.get(url, { credentials: 'include' });
    } catch (error) {
        console.error('Error fetching ptTemplate detail:', error);
        throw new Error('Failed to fetch pt template');
    }
}

export async function patchPtTemplate(
    tenantId: string,
    templateId: string,
    params: PtRequestType,
): Promise<{ success: boolean; data?: PtTemplateEditResponse; error?: string }> {
    try {
        const url = `${TENANT_API_BASE_URL}/tenants/${tenantId}/pt-templates/${templateId}`;

        const data = await Fetch.patch<PtRequestType, PtTemplateEditResponse>(url, {
            body: params,
            credentials: 'include',
        });

        return { success: true, data };
    } catch (error) {
        console.error('Error updating ptTemplate:', error);
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error occurred',
        };
    }
}

export async function submitPtTemplate(
    tenantId: string,
    params: PtRequestType,
): Promise<{ success: boolean; data?: PtTemplateAddResponse; error?: string }> {
    try {
        const url = `${TENANT_API_BASE_URL}/tenants/${tenantId}/pt-templates`;

        const data = await Fetch.post<PtRequestType, PtTemplateAddResponse>(url, {
            body: params,
            credentials: 'include',
        });

        return { success: true, data };
    } catch (error) {
        console.error('Error adding ptTemplate:', error);
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error occurred',
        };
    }
}

export async function fetchCategory(): Promise<{ categories: Category[] }> {
    try {
        return await Fetch.get(`/api/aggregator/categories`, {
            credentials: 'include',
        });
    } catch (error) {
        console.error(error);
        throw new Error('Failed to fetch Categories');
    }
}

export async function fetchProviderByCategory(categoryCode: string): Promise<ProviderByCategory> {
    try {
        return await Fetch.get(`/api/aggregator/categories/${categoryCode}/providers`, {
            credentials: 'include',
        });
    } catch (error) {
        console.error(error);
        throw new Error('Failed to fetch Categories');
    }
}

export async function fetchProviders(): Promise<ProvidersByCategoryResponse> {
    try {
        return await Fetch.get(`/api/aggregator/providers/by-category`, {
            credentials: 'include',
        });
    } catch (error) {
        console.error(error);
        throw new Error('Failed to fetch Providers');
    }
}

export async function fetchPtTemplateData({
    tenantId = '',
    page = 1,
    pageSize = 10,
    search = '',
}: FetchPtTemplateParams): Promise<FetchPtTemplateResult> {
    try {
        const query = new URLSearchParams({
            page: String(page),
            page_size: String(pageSize),
        });

        if (search) query.append('search', search);

        const url = `${TENANT_API_BASE_URL}/tenants/${tenantId}/pt-templates?${query.toString()}`;
<<<<<<< HEAD

        const data = await Fetch.get<{
            items: PtManagementTableDataType[];
            page: number;
            total_pages: number;
            total_count: number;
        }>(url, {
            credentials: 'include',
        });

=======
        const data = await Fetch.get<{
            templates: PtManagementTableDataType[];
            page: number;
            total_pages: number;
            total_count: number;
        }>(url, {
            credentials: 'include',
        });

>>>>>>> f8310febede7bbc14f2fae096ddc740a8afb8d58
        return {
            ptTemplates: data.templates,
            page: data.page,
            total_pages: data.total_pages,
            total_count: data.total_count,
        };
    } catch (error) {
        console.error('Error fetching ptTemplate data:', error);
        throw new Error(error instanceof Error ? error.message : 'Failed to fetch ptTemplate data');
    }
}
