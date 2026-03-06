export interface PermissionTemplate {
    template_id: string;
    template_name: string;
    description: string;
    permissions: string[];
    created_at: number;
    created_by: string;
    updated_at: number;
    updated_by?: string;
    remarks?: string;
    admin_count?: number;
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
    template_name: string;
    description: string;
    permissions: string[];
    remarks?: string;
}

export interface UpdatePermissionTemplateParams {
    templateId: string;
    template_name?: string;
    description?: string;
    permissions?: string[];
    remarks?: string;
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

    const res = await fetch(`/api/permission_templates?${params.toString()}`);
    if (!res.ok) throw new Error('Failed to fetch permission templates');
    return res.json();
}

export async function fetchPermissionTemplateById(templateId: string) {
    const res = await fetch(`/api/permissions/templates/${templateId}`);
    if (!res.ok) throw new Error('Permission template not found');
    return res.json();
}

export async function createPermissionTemplate({
    template_name,
    description,
    permissions,
    remarks,
}: CreatePermissionTemplateParams) {
    const res = await fetch(`/api/permissions/templates`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-Idempotency-Key': `create-template-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        },
        body: JSON.stringify({
            template_name,
            description,
            permissions,
            remarks,
        }),
    });

    if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to create permission template');
    }
    return res.json();
}

export async function updatePermissionTemplate({
    templateId,
    ...updates
}: UpdatePermissionTemplateParams) {
    console.log('Updating template:', { templateId, updates });

    const res = await fetch(`/api/permissions/templates/${templateId}`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
            'X-Idempotency-Key': `update-template-${templateId}-${Date.now()}`,
        },
        body: JSON.stringify(updates),
    });

    console.log('Update response status:', res.status);

    if (!res.ok) {
        let errorMessage = 'Failed to update permission template';
        try {
            const error = await res.json();
            errorMessage = error.error || error.message || errorMessage;
            console.log('Update error response:', error);
        } catch {
            console.log('Could not parse error response');
        }
        throw new Error(errorMessage);
    }

    const result = await res.json();
    console.log('Update success response:', result);
    return result;
}

export async function deletePermissionTemplate(templateId: string, force: boolean = false) {
    console.log('Deleting template:', { templateId, force });

    const params = new URLSearchParams();
    if (force) params.append('force', 'true');

    const url = `/api/permissions/templates/${templateId}${params.toString() ? `?${params.toString()}` : ''}`;
    console.log('Delete URL:', url);

    const res = await fetch(url, {
        method: 'DELETE',
        headers: {
            'X-Idempotency-Key': `delete-template-${templateId}-${Date.now()}`,
        },
    });

    console.log('Delete response status:', res.status);

    if (!res.ok) {
        let errorMessage = 'Failed to delete permission template';
        try {
            const error = await res.json();
            errorMessage = error.error || error.message || errorMessage;
            console.log('Delete error response:', error);
        } catch {
            console.log('Could not parse error response');
        }
        throw new Error(errorMessage);
    }

    const contentType = res.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
        const result = await res.json();
        console.log('Delete success response:', result);
        return result;
    } else {
        return {
            success: true,
            message: 'Permission template deleted successfully',
        };
    }
}

export async function fetchAvailablePermissions(category?: string) {
    const params = new URLSearchParams();
    if (category) params.append('category', category);

    const res = await fetch(
        `/api/permissions/available${params.toString() ? `?${params.toString()}` : ''}`,
    );
    if (!res.ok) throw new Error('Failed to fetch available permissions');
    return res.json();
}
