import { TENANT_API_BASE_URL } from '@/lib/config';
import Fetch from '@/lib/api';

interface Props {
    tenantId: string;
    start_date?: number | null;
    end_date?: number | null;
    event_type?: string;
    operator_id?: string;
    page?: number;
    page_size?: number;
    search?: string;
}

export async function fetchAuditData({
    tenantId,
    start_date,
    end_date,
    event_type,
    operator_id,
    page,
    page_size,
    search,
}: Props) {
    try {
        const params = new URLSearchParams();
        if (search) params.append('search', search);
        if (start_date !== undefined && start_date !== null) {
            params.append('start_date', start_date.toString());
        }
        if (end_date !== undefined && end_date !== null) {
            params.append('end_date', end_date.toString());
        }
        if (event_type) {
            params.append('event_type', event_type);
        }
        if (operator_id) {
            params.append('operator_id', operator_id);
        }
        if (page !== undefined) {
            params.append('page', page.toString());
        }
        if (page_size !== undefined) {
            params.append('page_size', page_size.toString());
        }

        const url = `${TENANT_API_BASE_URL}/tenants/${tenantId}/logs?${params.toString()}`;

        return Fetch.get(url, {
            credentials: 'include',
        });
    } catch (error: unknown) {
        if (error instanceof Error) {
            throw new Error(error.message || 'Failed to fetch Audit Logs');
        }
        throw new Error('Failed to fetch Audit Logs');
    }
}
