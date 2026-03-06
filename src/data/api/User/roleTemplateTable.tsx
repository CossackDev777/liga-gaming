import { AvailableRolesResponse } from '@/components/Modal/RoleTemplate/RoleTemplateModal';
import Fetch from '@/lib/api';
import { ApiError } from '@/lib/api-utils';
import { USER_API_BASE_URL } from '@/lib/config';

export interface RoleTemplateById {
    template_id: string;
    template_name: string;
    description: string;
    categories?: {
        category: string;
        features: {
            feature_id: string;
            feature_code: string;
            feature_name: string;
            is_allowed: boolean;
            permission_keys: string[];
        }[];
    }[];
    created_at: number;
    created_by: string;
    updated_at: number;
    updated_by?: string;
}

export interface FetchRoleTemplatesParams {
    page?: number;
    page_size?: number;
    search?: string;
    include_permissions?: boolean;
    sort_by?: string;
    sort_order?: 'asc' | 'desc';
}

export interface CreateRoleTemplateParams {
    tenant_id?: string;
    description: string;
    permissions: string[];
    features: Record<string, boolean>;
    template_name: string;
}

export interface UpdateRoleTemplateParams {
    template_id: string;
    template_name: string;
    description: string;
    permissions: string[];
    features: Record<string, boolean>;
}

export interface RoleTemplate {
    template_id: string;
    template_name: string;
    description: string;
    created_at: number;
    created_by: string;
    updated_at: number;
    updated_by?: string;
}

export interface PermissionTemplatesResponse {
    items: RoleTemplate[];
    page: number;
    page_size: number;
    total_count: number;
    total_pages: number;
}

export interface UpdateRoleTemplateResponse {
    success: boolean;
    message: string;
}

export async function fetchRoleTemplates({
    page = 1,
    page_size = 20,
    search,
    include_permissions = false,
    sort_by = 'created_at',
    sort_order = 'desc',
}: FetchRoleTemplatesParams) {
    const params = new URLSearchParams({
        page: page.toString(),
        page_size: page_size.toString(),
        include_permissions: include_permissions.toString(),
        sort_by,
        sort_order,
    });

    if (search) params.append('search', search);
    try {
        return await Fetch.get<PermissionTemplatesResponse>(
            `${USER_API_BASE_URL}/permissions/templates?${params.toString()}`,
            {
                headers: {
                    'X-Is-Permission': 'false',
                },
            },
        );
    } catch (error) {
        if (error instanceof ApiError) {
            const errorMessage =
                error.details?.message || error.message || 'Failed to fetch Role Templates';
            throw new Error(errorMessage);
        }
        throw error;
    }
}

export async function fetchRoleTemplateById(templateId: string) {
    try {
        return await Fetch.get<RoleTemplateById>(
            `${USER_API_BASE_URL}/permissions/templates/${templateId}`,
            {
                headers: {
                    'X-Is-Permission': 'false',
                },
            },
        );
    } catch (error) {
        if (error instanceof ApiError) {
            const errorMessage =
                error.details?.message || error.message || 'Failed to fetch role template';
            throw new Error(errorMessage);
        }
        throw error;
    }
}

export async function createRoleTemplate({
    description,
    permissions,
    features,
    template_name,
}: CreateRoleTemplateParams) {
    try {
        return await Fetch.post<CreateRoleTemplateParams, RoleTemplateById>(
            `${USER_API_BASE_URL}/permissions/templates`,
            {
                headers: {
                    'X-Idempotency-Key': `create-template-${Date.now()}-${Math.random()
                        .toString(36)
                        .slice(2)}`,
                    'X-Is-Permission': 'false',
                },
                body: {
                    template_name,
                    description,
                    permissions,
                    features,
                },
            },
        );
    } catch (error) {
        if (error instanceof ApiError) {
            const errorMessage =
                error.details?.message || error.message || 'Failed to create role template';
            throw new Error(errorMessage);
        }
        throw error;
    }
}

export async function updateRoleTemplate({ template_id, ...updates }: UpdateRoleTemplateParams) {
    try {
        return await Fetch.patch<Partial<UpdateRoleTemplateParams>, UpdateRoleTemplateResponse>(
            `${USER_API_BASE_URL}/permissions/templates/${template_id}`,
            {
                headers: {
                    'X-Is-Permission': 'false',
                },
                body: updates,
            },
        );
    } catch (error) {
        if (error instanceof ApiError) {
            const errorMessage =
                error.details?.message || error.message || 'Failed to update role template';
            throw new Error(errorMessage);
        }
        throw error;
    }
}

export async function deleteRoleTemplate(tenantId: string) {
    const params = new URLSearchParams();

    const url = `${USER_API_BASE_URL}/permissions/templates/${tenantId}${params.toString() ? `?${params.toString()}` : ''}`;

    return await Fetch.delete(url);
}

export async function fetchAvailablePermissions() {
    try {
        return await Fetch.get<AvailableRolesResponse>(
            `${USER_API_BASE_URL}/permissions/available`,
        );
    } catch (error) {
        if (error instanceof ApiError) {
            const errorMessage =
                error.details?.message || error.message || 'Failed to fetch available permissions';
            throw new Error(errorMessage);
        }
        throw error;
    }
}
