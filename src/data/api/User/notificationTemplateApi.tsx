import { TENANT_API_BASE_URL } from '@/lib/config';
import Fetch from '@/lib/api';

export interface FetchNotificationTemplatesParams {
    tenantId: string;
    page?: number;
    page_size?: number;
    language?: string;
    channel?: 'email' | 'sms' | 'push';
    template_code?: string;
    is_active?: boolean;
    query?: string;
    category?: 'authentication' | 'security' | 'profile' | 'access';
}

export interface CreateNotificationTemplateParams {
    tenantId: string;
    template_code: string;
    language: string;
    channel: 'email' | 'sms' | 'push';
    subject?: string;
    content: string;
    content_format?: 'plain' | 'markdown' | 'html';
    category?: 'authentication' | 'security' | 'profile' | 'access';
    variables: Record<string, string>;
    is_active?: boolean;
}

export interface UpdateNotificationTemplateParams {
    tenantId: string;
    templateId: string;
    template_code?: string;
    subject?: string;
    content?: string;
    content_format?: 'plain' | 'markdown' | 'html';
    variables?: Record<string, string>;
    category?: 'authentication' | 'security' | 'profile' | 'access';
    is_active?: boolean;
}

export interface NotificationTemplate {
    template_id: string;
    template_code: string;
    language: string;
    channel: 'email' | 'sms' | 'push';
    category: 'authentication' | 'security' | 'profile' | 'access';
    subject: string | null;
    content: string;
    content_format: 'plain' | 'markdown' | 'html';
    variables: Record<string, string>;
    is_active: boolean;
    created_at: number;
    updated_at: number;
    created_by: string;
}

export interface NotificationVariable {
    description: string;
    sample_value: string;
    required_for: string[];
}

export interface NotificationVariables {
    user: Record<string, NotificationVariable>;
    system: Record<string, NotificationVariable>;
    context: Record<string, NotificationVariable>;
}

export async function fetchNotificationTemplates({
    tenantId,
    page = 1,
    page_size = 20,
    language,
    channel,
    template_code,
    is_active,
    query,
    category,
}: FetchNotificationTemplatesParams) {
    const params = new URLSearchParams({
        page: String(page),
        page_size: String(page_size),
    });

    if (language) params.append('language', language);
    if (channel) params.append('channel', channel);
    if (template_code) params.append('template_code', template_code);
    if (is_active !== undefined) params.append('is_active', String(is_active));
    if (query) params.append('query', query);
    if (category) params.append('category', category);

    const url = `${TENANT_API_BASE_URL}/tenants/${tenantId}/templates/notifications?${params.toString()}`;

    return Fetch.get(url, { credentials: 'include' });
}

export async function createNotificationTemplate({
    tenantId,
    template_code,
    language,
    channel,
    subject,
    content,
    content_format = 'plain',
    category = 'authentication',
    variables,
    is_active = true,
}: CreateNotificationTemplateParams) {
    const url = `${TENANT_API_BASE_URL}/tenants/${tenantId}/templates/notifications`;

    return Fetch.post<Omit<CreateNotificationTemplateParams, 'tenantId'>, NotificationTemplate>(
        url,
        {
            body: {
                template_code,
                language,
                channel,
                subject,
                content,
                content_format,
                category,
                variables,
                is_active,
            },
            credentials: 'include',
        },
    );
}

export async function updateNotificationTemplate({
    tenantId,
    templateId,
    ...updates
}: UpdateNotificationTemplateParams) {
    const url = `${TENANT_API_BASE_URL}/tenants/${tenantId}/templates/notifications/${templateId}`;

    return Fetch.patch<Partial<UpdateNotificationTemplateParams>, NotificationTemplate>(url, {
        body: updates,
        credentials: 'include',
    });
}

export async function deleteNotificationTemplate(tenantId: string, templateId: string) {
    const url = `${TENANT_API_BASE_URL}/tenants/${tenantId}/templates/notifications/${templateId}`;

    return Fetch.delete(url, {
        credentials: 'include',
    });
}

export async function fetchNotificationVariables(
    tenantId: string,
    category?: 'user' | 'system' | 'context',
    query?: string,
): Promise<NotificationVariables> {
    const params = new URLSearchParams();
    if (category) params.append('category', category);
    if (query) params.append('query', query);

    const url = `${TENANT_API_BASE_URL}/tenants/${tenantId}/templates/notifications/variables${
        params.toString() ? `?${params.toString()}` : ''
    }`;

    return Fetch.get<NotificationVariables>(url, {
        credentials: 'include',
    });
}
