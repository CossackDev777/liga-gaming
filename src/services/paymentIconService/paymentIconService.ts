import { ANNOUNCEMENT_API_BASE_URL } from '@/lib/config';
import { PaymentIcon } from '@/types/paymentIcon';
import Fetch from '@/lib/api';
import { ApiError } from '@/lib/api-utils';

export async function uploadPaymentIcon(params: {
    tenant_id?: string;
    label: string;
    icon?: File;
    iconId?: string;
}) {
    const formData = new FormData();
    formData.append('label', params.label);

    if (params.icon instanceof File) {
        formData.append('icon', params.icon);
    }

    if (!params.iconId && params.tenant_id) {
        formData.append('tenant_id', params.tenant_id);
    }

    const url = params.iconId
        ? `${ANNOUNCEMENT_API_BASE_URL}/payment-icon/${params.iconId}`
        : `${ANNOUNCEMENT_API_BASE_URL}/payment-icon`;

    try {
        return params.iconId
            ? Fetch.patch(url, { body: formData })
            : Fetch.post(url, { body: formData });
    } catch (error) {
        throw error;
    }
}

export async function getPaymentIcons(tenant_id: string): Promise<PaymentIcon[]> {
    try {
        return await Fetch.get(`${ANNOUNCEMENT_API_BASE_URL}/payment-icon/${tenant_id}`);
    } catch (error) {
        if (error instanceof ApiError) {
            throw new Error(`Failed to fetch payment icons. ${error.message}`);
        }

        throw error;
    }
}

export async function deletePaymentIcon(iconId: string) {
    try {
        return await Fetch.delete(`${ANNOUNCEMENT_API_BASE_URL}/payment-icon/${iconId}`);
    } catch (error) {
        if (error instanceof ApiError) {
            throw new Error(`Failed to delete payment icon. ${error.message}`);
        }
        throw error;
    }
}
