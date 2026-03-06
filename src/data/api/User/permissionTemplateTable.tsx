import Fetch from '@/lib/api';
import { USER_API_BASE_URL } from '@/lib/config';
import {
    CreateRoleTemplateParams,
    PermissionTemplatesResponse,
    RoleTemplateById,
    UpdateRoleTemplateParams,
    UpdateRoleTemplateResponse,
} from './roleTemplateTable';
import { AvailablePermissionsResponse } from '@/components/Modal/PermissionTemplate/permissionTemplateModal';
import { ApiError } from '@/lib/api-utils';

export interface PermissionTemplate {
    template_id: string;
    template_name: string;
    description: string;
    permissions?: string[];
    features?: Record<string, boolean>;
    created_at: number;
    created_by: string;
    updated_at: number;
    updated_by?: string;
}

export interface FetchPermissionTemplatesParams {
    page?: number;
    page_size?: number;
    search?: string;
    include_permissions?: boolean;
    sort_by?: string;
    sort_order?: 'asc' | 'desc';
}

export interface CreatePermissionTemplateParams {
    tenant_id?: string;
    description: string;
    permissions: string[];
    features: Record<string, boolean>;
    template_name: string;
}

export interface UpdatePermissionTemplateParams {
    template_id: string;
    description: string;
    permissions: string[];
    features: Record<string, boolean>;
}

export async function fetchPermissionTemplates({
    page = 1,
    page_size = 20,
    search,
    include_permissions = false,
    sort_by = 'created_at',
    sort_order = 'desc',
}: FetchPermissionTemplatesParams) {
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
                    'X-Is-Permission': 'true',
                },
            },
        );
    } catch (error) {
        if (error instanceof ApiError) {
            const errorMessage =
                error.details?.message || error.message || 'Failed to fetch Permission Templates';
            throw new Error(errorMessage);
        }
        throw error;
    }
}

export async function fetchPermissionTemplateById(templateId: string) {
    try {
        return await Fetch.get<RoleTemplateById>(
            `${USER_API_BASE_URL}/permissions/templates/${templateId}`,
            {
                headers: {
                    'X-Is-Permission': 'true',
                },
            },
        );
    } catch (error) {
        if (error instanceof ApiError) {
            const errorMessage =
                error.details?.message || error.message || 'Failed to fetch Permission Template';
            throw new Error(errorMessage);
        }
        throw error;
    }
}

export async function createPermissionTemplate({
    description,
    permissions,
    features,
    template_name,
}: CreatePermissionTemplateParams) {
    try {
        return await Fetch.post<CreateRoleTemplateParams, RoleTemplateById>(
            `${USER_API_BASE_URL}/permissions/templates`,
            {
                headers: {
                    'X-Idempotency-Key': `create-template-${Date.now()}-${Math.random()
                        .toString(36)
                        .slice(2)}`,
                    'X-Is-Permission': 'true',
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
                error.details?.message || error.message || 'Failed to create Permission Template';
            throw new Error(errorMessage);
        }
        throw error;
    }
}

export async function updatePermissionTemplate({
    template_id,
    ...updates
}: UpdatePermissionTemplateParams) {
    try {
        return await Fetch.patch<Partial<UpdateRoleTemplateParams>, UpdateRoleTemplateResponse>(
            `${USER_API_BASE_URL}/permissions/templates/${template_id}`,
            {
                headers: {
                    'X-Is-Permission': 'true',
                },
                body: updates,
            },
        );
    } catch (error) {
        if (error instanceof ApiError) {
            const errorMessage =
                error.details?.message || error.message || 'Failed to update Permission Template';
            throw new Error(errorMessage);
        }
        throw error;
    }
}

export async function deletePermissionTemplate(tenantId: string) {
    const params = new URLSearchParams();

    const url = `${USER_API_BASE_URL}/permissions/templates/${tenantId}${params.toString() ? `?${params.toString()}` : ''}`;
    try {
        return await Fetch.delete(url);
    } catch (error) {
        if (error instanceof ApiError) {
            const errorMessage =
                error.details?.message || error.message || 'Failed to delete Permission Template';
            throw new Error(errorMessage);
        }
        throw error;
    }
}

export async function fetchAvailablePermissions() {
    try {
        return await Fetch.get<AvailablePermissionsResponse>(
            `${USER_API_BASE_URL}/permissions/available`,
            {
                headers: {
                    'X-Is-Permission': 'true',
                },
            },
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
