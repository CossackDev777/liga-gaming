import {
    TenantFullInfoType,
    Balance,
    TransferAmount,
    SystemAccess,
    TenantAddDataType,
    TenantEditDataType,
    TenantEditResponse,
    TenantAddResponse,
} from '@/types/tenantTypes';
import { PtManagementTableDataType } from '@/types/ptTypes';
import { SystemAccessEditResponse } from '@/types/themeTypes';
import { TENANT_API_BASE_URL } from '@/lib/config';
import Fetch from '@/lib/api';
<<<<<<< HEAD

=======
import { getTenantId } from '@/utils/authStorage';
>>>>>>> f8310febede7bbc14f2fae096ddc740a8afb8d58
const timezoneData = [
    'UTC',
    'America/New_York',
    'America/Chicago',
    'America/Denver',
    'America/Los_Angeles',
    'America/Sao_Paulo',
    'Europe/London',
    'Europe/Berlin',
    'Europe/Paris',
    'Europe/Moscow',
    'Europe/Istanbul',
    'Africa/Johannesburg',
    'Asia/Dubai',
    'Asia/Jerusalem',
    'Asia/Riyadh',
    'Asia/Kolkata',
    'Asia/Bangkok',
    'Asia/Hong_Kong',
    'Asia/Tokyo',
    'Asia/Shanghai',
    'Asia/Singapore',
    'Asia/Seoul',
    'Australia/Sydney',
    'Australia/Perth',
    'Pacific/Auckland',
];

const currencyData = ['USD', 'EUR', 'GBP'];

export const fetchTimezoneOptions = async (): Promise<string[]> => timezoneData;
export const fetchCurrencyOptions = async (): Promise<string[]> => currencyData;

<<<<<<< HEAD
export async function fetchPtTemplate(tenantId: string): Promise<PtManagementTableDataType[]> {
    try {
        const url = `${TENANT_API_BASE_URL}/tenants/${tenantId}/pt-templates`;

        const data = await Fetch.get<{ items: PtManagementTableDataType[] }>(url, {
            credentials: 'include',
        });

        return data?.items ?? [];
=======
export async function fetchPtTemplate(): Promise<PtManagementTableDataType[]> {
    try {
        const tenant_id = getTenantId();
        const url = `${TENANT_API_BASE_URL}/tenants/${tenant_id}/pt-templates`;
        const data = await Fetch.get<{ templates: PtManagementTableDataType[] }>(url, {
            credentials: 'include',
        });
        return data?.templates ?? [];
>>>>>>> f8310febede7bbc14f2fae096ddc740a8afb8d58
    } catch (error) {
        console.error('Error fetching pt template:', error);
        throw new Error('Failed to fetch pt template');
    }
}

export async function submitAddTenant(
    payload: TenantAddDataType,
): Promise<{ success: boolean; data?: TenantAddResponse; error?: string }> {
    try {
        const url = `${TENANT_API_BASE_URL}/tenants`;
<<<<<<< HEAD

=======
>>>>>>> f8310febede7bbc14f2fae096ddc740a8afb8d58
        const data = await Fetch.post<TenantAddDataType, TenantAddResponse>(url, {
            body: payload,
            credentials: 'include',
        });

        return { success: true, data };
    } catch (error) {
        console.error('Submit add tenant failed:', error);
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error occurred',
        };
    }
}

export async function submitEditTenant(
    tenantId: string,
    payload: TenantEditDataType,
): Promise<{ success: boolean; data?: TenantEditResponse; error?: string }> {
    try {
        const url = `${TENANT_API_BASE_URL}/tenants/${tenantId}`;

        const data = await Fetch.put<TenantEditDataType, TenantEditResponse>(url, {
            body: payload,
            credentials: 'include',
        });

        return { success: true, data };
    } catch (error) {
        console.error('Submit edit tenant failed:', error);
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error occurred',
        };
    }
}

export async function updateTenantSetting(
    tenantId: string,
    updatedValue: TenantFullInfoType,
): Promise<{ success: boolean; data?: TenantEditResponse; error?: string }> {
    try {
        const url = `${TENANT_API_BASE_URL}/tenants/${tenantId}`;

        const data = await Fetch.put<TenantFullInfoType, TenantEditResponse>(url, {
            body: updatedValue,
            credentials: 'include',
        });

        return { success: true, data };
    } catch (error) {
        console.error('Error updating tenant:', error);
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error occurred',
        };
    }
}

export async function getTenantById(tenantId: string): Promise<TenantFullInfoType> {
    try {
        const url = `${TENANT_API_BASE_URL}/tenants/${tenantId}`;
        return await Fetch.get<TenantFullInfoType>(url, {
            credentials: 'include',
        });
    } catch (error) {
        console.error(error);
        throw new Error('Failed to get tenant by id');
    }
}

export async function updateTenant(
    tenantId: string,
    payload: Partial<TenantFullInfoType>,
): Promise<SystemAccess> {
    try {
        const url = `${TENANT_API_BASE_URL}/tenants/${tenantId}`;

        const data = await Fetch.put<Partial<TenantFullInfoType>, TenantFullInfoType>(url, {
            body: payload,
            credentials: 'include',
        });

        return data.system_access;
    } catch (error) {
        console.error(error);
        throw new Error('Failed to update tenant');
    }
}

export async function fetchBalance(tenantId: string): Promise<Balance> {
    try {
        const url = `${TENANT_API_BASE_URL}/tenants/${tenantId}/finances`;
        return await Fetch.get<Balance>(url, { credentials: 'include' });
    } catch (error) {
        console.error('Error fetching Balance:', error);
        throw new Error('Failed to fetch Balance');
    }
}

export async function submitTransfer(type: string, tenantId: string, payload: TransferAmount) {
    try {
        const url = `/api/wallet/tenant/${tenantId}/${type}`;

        const data = await Fetch.post<TransferAmount, unknown>(url, {
            body: payload,
            credentials: 'include',
        });

        return { success: true, data };
    } catch (error) {
        console.error('Submit Transfer failed:', error);
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error occurred',
        };
    }
}

export async function fetchSystemAccess(tenantId: string): Promise<SystemAccess> {
    try {
        const url = `${TENANT_API_BASE_URL}/tenants/${tenantId}/system-access`;

        const data = await Fetch.get<{ system_access: SystemAccess }>(url, {
            credentials: 'include',
        });

        return data.system_access;
    } catch (error) {
        console.error(error);
        throw new Error('Failed to fetch System Access');
    }
}

export async function putSystemAccess(
    tenantId: string,
    payload: SystemAccess,
): Promise<{ success: boolean; data?: SystemAccessEditResponse; error?: string }> {
    try {
        const url = `${TENANT_API_BASE_URL}/tenants/${tenantId}/system-access`;

        const data = await Fetch.put<SystemAccess, SystemAccessEditResponse>(url, {
            body: payload,
            credentials: 'include',
        });

        return { success: true, data };
    } catch (error) {
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error occurred',
        };
    }
}
