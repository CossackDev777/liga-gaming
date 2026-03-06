import { PAYMENT_API_BASE_URL } from '@/lib/config';
import { getAccessToken, getTenantId } from '@/utils/authStorage';
import {
    NotificationTemplateResponse,
    EventTypeInfo,
    VariableInfo,
    CreateTemplateParams,
    UpdateTemplateParams,
    FetchNotificationTemplatesParams,
    NotificationTemplatesResponse,
    EventTypesResponse,
    TemplateVariablesResponse,
    CreateTemplateApiResponse,
    UpdateTemplateApiResponse,
    DeleteTemplateApiResponse,
} from '@/types/paymentTypes';

// Re-export types for convenience
export type {
    NotificationTemplateResponse,
    EventTypeInfo,
    VariableInfo,
    CreateTemplateParams,
    UpdateTemplateParams,
    FetchNotificationTemplatesParams,
    NotificationTemplatesResponse,
    EventTypesResponse,
    TemplateVariablesResponse,
    CreateTemplateApiResponse,
    UpdateTemplateApiResponse,
    DeleteTemplateApiResponse,
};

// ============ HELPERS ============

const getUserIdFromToken = (): string | null => {
    const token = getAccessToken();
    if (!token) return null;

    try {
        const parts = token.split('.');
        if (parts.length !== 3) return null;
        const payload = JSON.parse(atob(parts[1]));
        return payload.sub || null;
    } catch {
        return null;
    }
};

const getHeaders = (includeContentType = true): HeadersInit => {
    const token = getAccessToken();
    const tenantId = getTenantId();
    const userId = getUserIdFromToken();

    return {
        ...(includeContentType && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
        ...(tenantId && { 'X-Tenant-ID': tenantId }),
        ...(userId && { 'X-Admin-User-ID': userId }),
        'X-Request-ID': `req-${Date.now()}`,
    };
};

const handleApiError = async (response: Response, defaultMessage: string): Promise<never> => {
    let errorMessage = `HTTP ${response.status}: ${response.statusText}`;

    try {
        const contentType = response.headers.get('content-type');
        if (contentType?.includes('application/json')) {
            const errorBody = await response.json();
            console.error('[Notification API] Error Response:', errorBody);

            if (errorBody.message && typeof errorBody.message === 'object') {
                errorMessage = errorBody.message.message || errorBody.message.error;
            } else {
                errorMessage =
                    errorBody.message ||
                    errorBody.error ||
                    errorBody.detail ||
                    (Array.isArray(errorBody.errors) ? errorBody.errors.join(', ') : null) ||
                    JSON.stringify(errorBody);
            }

            const userFriendlyErrors: Record<string, string> = {
                UNAUTHORIZED: 'You are not authorized to access notification templates.',
                INSUFFICIENT_PERMISSIONS:
                    'You do not have permission to manage notification templates.',
                INVALID_PARAMETERS: 'Invalid request parameters. Please check your input.',
                TEMPLATE_CODE_EXISTS:
                    'A template with this code already exists. Please use a different code.',
                INVALID_EVENT_TYPE: 'Invalid event type. Please select a valid payment event.',
                INVALID_TEMPLATE_SYNTAX:
                    'Template syntax error. Please check your template content.',
                TEMPLATE_NOT_FOUND: 'Template not found. It may have been deleted.',
                VARIABLE_MISMATCH: 'Variables in content do not match the variables list.',
                LAST_TEMPLATE_FOR_EVENT:
                    'Cannot delete the last template for this event/channel/language combination.',
                TEMPLATE_IN_USE: 'This template is currently being used and cannot be deleted.',
                INTERNAL_ERROR: 'An internal error occurred. Please try again later.',
            };

            if (errorBody.error_code && userFriendlyErrors[errorBody.error_code]) {
                errorMessage = userFriendlyErrors[errorBody.error_code];
            }
        }
    } catch {
        // If parsing fails, use the default message
    }

    throw new Error(errorMessage || defaultMessage);
};

// ============ API FUNCTIONS ============

/**
 * Fetch notification templates
 * GET /payment/notification-templates
 */
export async function fetchNotificationTemplates({
    event_type,
    channel,
    language,
    is_active,
    search,
    page = 1,
    page_size = 20,
}: FetchNotificationTemplatesParams): Promise<NotificationTemplatesResponse> {
    const params = new URLSearchParams({
        page: page.toString(),
        page_size: page_size.toString(),
    });

    if (event_type) params.append('event_type', event_type);
    if (channel) params.append('channel', channel);
    if (language) params.append('language', language);
    if (is_active !== undefined) params.append('is_active', is_active.toString());
    if (search) params.append('search', search);

    console.log('[Notification API] Fetching templates with params:', params.toString());

    const response = await fetch(
        `${PAYMENT_API_BASE_URL}/payment/notification-templates?${params.toString()}`,
        {
            method: 'GET',
            headers: getHeaders(),
            cache: 'no-store',
        },
    );

    if (!response.ok) {
        await handleApiError(response, 'Failed to fetch notification templates');
    }

    const data = await response.json();
    console.log('[Notification API] Fetched templates:', data);

    return data;
}

/**
 * Get event types
 * GET /payment/notification-templates/event-types
 */
export async function fetchEventTypes(): Promise<EventTypesResponse> {
    console.log('[Notification API] Fetching event types');

    const response = await fetch(
        `${PAYMENT_API_BASE_URL}/payment/notification-templates/event-types`,
        {
            method: 'GET',
            headers: getHeaders(),
            cache: 'no-store',
        },
    );

    if (!response.ok) {
        await handleApiError(response, 'Failed to fetch event types');
    }

    const data = await response.json();
    console.log('[Notification API] Fetched event types:', data);

    return data;
}

/**
 * Get template variables for an event type
 * GET /payment/notification-templates/variables/{eventType}
 */
export async function fetchTemplateVariables(
    eventType: string,
): Promise<TemplateVariablesResponse> {
    console.log('[Notification API] Fetching variables for event type:', eventType);

    const response = await fetch(
        `${PAYMENT_API_BASE_URL}/payment/notification-templates/variables/${eventType}`,
        {
            method: 'GET',
            headers: getHeaders(),
            cache: 'no-store',
        },
    );

    if (!response.ok) {
        await handleApiError(response, 'Failed to fetch template variables');
    }

    const data = await response.json();
    console.log('[Notification API] Fetched variables:', data);

    return data;
}

/**
 * Get notification template details
 * GET /payment/notification-templates/{templateId}
 */
export async function fetchNotificationTemplate(
    templateId: string,
): Promise<NotificationTemplateResponse> {
    console.log('[Notification API] Fetching template:', templateId);

    const response = await fetch(
        `${PAYMENT_API_BASE_URL}/payment/notification-templates/${templateId}`,
        {
            method: 'GET',
            headers: getHeaders(),
            cache: 'no-store',
        },
    );

    if (!response.ok) {
        await handleApiError(response, 'Failed to fetch notification template');
    }

    const data = await response.json();
    console.log('[Notification API] Fetched template:', data);

    return data;
}

/**
 * Create notification template
 * POST /payment/notification-templates
 */
export async function createNotificationTemplate(
    templateData: CreateTemplateParams,
): Promise<{ success: true; data: CreateTemplateApiResponse } | { success: false; error: string }> {
    console.log('[Notification API] Creating template:', templateData);

    const response = await fetch(`${PAYMENT_API_BASE_URL}/payment/notification-templates`, {
        method: 'POST',
        headers: {
            ...getHeaders(),
            'X-Idempotency-Key': `create-template-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        },
        body: JSON.stringify(templateData),
    });

    if (!response.ok) {
        let errorMessage = 'Failed to create notification template';
        try {
            const errorBody = await response.json();
            console.error('[Notification API] Create error:', errorBody);

            if (errorBody.message && typeof errorBody.message === 'object') {
                errorMessage = errorBody.message.message || errorBody.message.error;
            } else {
                errorMessage = errorBody.message || errorBody.error || errorMessage;
            }

            const userFriendlyErrors: Record<string, string> = {
                TEMPLATE_CODE_EXISTS:
                    'A template with this code already exists. Please use a different code.',
                INVALID_EVENT_TYPE: 'Invalid event type. Please select a valid payment event.',
                INVALID_TEMPLATE_SYNTAX:
                    'Template syntax error. Please check your template content.',
            };

            if (errorBody.error_code && userFriendlyErrors[errorBody.error_code]) {
                errorMessage = userFriendlyErrors[errorBody.error_code];
            }
        } catch {
            // Use default error message
        }
        return { success: false, error: errorMessage };
    }

    const data = await response.json();
    console.log('[Notification API] Created template:', data);

    return { success: true, data };
}

/**
 * Update notification template
 * PATCH /payment/notification-templates/{templateId}
 */
export async function updateNotificationTemplate(
    templateId: string,
    updateData: UpdateTemplateParams,
): Promise<UpdateTemplateApiResponse> {
    console.log('[Notification API] Updating template:', templateId, updateData);

    const response = await fetch(
        `${PAYMENT_API_BASE_URL}/payment/notification-templates/${templateId}`,
        {
            method: 'PATCH',
            headers: getHeaders(),
            body: JSON.stringify(updateData),
        },
    );

    if (!response.ok) {
        await handleApiError(response, 'Failed to update notification template');
    }

    const data = await response.json();
    console.log('[Notification API] Updated template:', data);

    return data;
}

/**
 * Delete notification template
 * DELETE /payment/notification-templates/{templateId}
 */
export async function deleteNotificationTemplate(
    templateId: string,
): Promise<DeleteTemplateApiResponse> {
    console.log('[Notification API] Deleting template:', templateId);

    const response = await fetch(
        `${PAYMENT_API_BASE_URL}/payment/notification-templates/${templateId}`,
        {
            method: 'DELETE',
            headers: {
                ...getHeaders(false),
                'X-Idempotency-Key': `delete-template-${templateId}-${Date.now()}`,
            },
        },
    );

    if (!response.ok) {
        // Handle already deleted case
        try {
            const errorBody = await response.json();
            if (errorBody.error_code === 'TEMPLATE_NOT_FOUND') {
                return {
                    message: 'Template already deleted',
                    timestamp: Math.floor(Date.now() / 1000),
                    request_id: `req-${Date.now()}`,
                };
            }
        } catch {
            // Continue with error handling
        }
        await handleApiError(response, 'Failed to delete notification template');
    }

    const data = await response.json();
    console.log('[Notification API] Deleted template:', data);

    return data;
}

// ============ STATIC OPTIONS ============

/**
 * Get channel options for dropdowns
 */
export function getChannelOptions(): { value: string; label: string }[] {
    return [
        { value: 'EMAIL', label: 'Email' },
        { value: 'SMS', label: 'SMS' },
        { value: 'PUSH', label: 'Push' },
        { value: 'IN_APP', label: 'In-App' },
    ];
}

/**
 * Get language options for dropdowns
 */
export function getLanguageOptions(): { value: string; label: string }[] {
    return [
        { value: 'en-US', label: 'English (US)' },
        { value: 'zh-CN', label: 'Chinese (CN)' },
        { value: 'th-TH', label: 'Thai (TH)' },
        { value: 'es-ES', label: 'Spanish (ES)' },
        { value: 'fr-FR', label: 'French (FR)' },
    ];
}

/**
 * Get static event type options (fallback if API fails)
 */
export function getStaticEventTypeOptions(): { value: string; label: string }[] {
    return [
        { value: 'DEPOSIT_APPROVED', label: 'Deposit Approved' },
        { value: 'DEPOSIT_REJECTED', label: 'Deposit Rejected' },
        { value: 'WITHDRAWAL_APPROVED', label: 'Withdrawal Approved' },
        { value: 'WITHDRAWAL_REJECTED', label: 'Withdrawal Rejected' },
        { value: 'RECEIPT_UPLOADED', label: 'Receipt Uploaded' },
        { value: 'MANUAL_APPROVAL_REQUIRED', label: 'Manual Approval Required' },
        { value: 'DISPUTE_OPENED', label: 'Dispute Opened' },
        { value: 'DISPUTE_RESOLVED', label: 'Dispute Resolved' },
    ];
}
