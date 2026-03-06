'use server';

import { USER_API_BASE_URL } from '@/lib/config';
import type { LoginPayload } from '@/types/auth';
import { cookies } from 'next/headers';

const DEFAULT_TENANT_ID = 'd1b9b3e0-8b6f-4a3c-8b8a-0b7b6a1e3b5e';

// Login function
export async function loginApi(payload: LoginPayload) {
    try {
        const cookieStore = await cookies();
        const tenantId = cookieStore.get('tenant_id')?.value || DEFAULT_TENANT_ID;

        const response = await fetch(`${USER_API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-Is-Admin': 'true',
                'X-Tenant-ID': tenantId,
                'X-Request-ID': 'req-123456',
                'X-IP-Address': 'A random IPv4 address',
                'X-Device-ID': 'device-uuid-admin-123',
                'X-Device-Name': 'Admin Desktop',
                'X-Browser-Fingerprint': 'demo-browser-fp',
            },
            body: JSON.stringify(payload),
        });

        const data = await response.json();

        if (!response.ok) {
            return {
                success: false,
                error: data?.error || data?.message || JSON.stringify(data),
            };
        }
        cookieStore.set({
            name: 'refresh_token',
            value: data.refresh_token || '',
            httpOnly: true,
            secure: true,
            path: '/',
            sameSite: 'lax',
        });
        return { success: true, data };
    } catch (error) {
        if (error instanceof Error) {
            console.error('Network error:', error.message);
            return { success: false, error: error.message };
        }
        console.error('Unknown error:', error);
        return { success: false, error: 'Unknown network error' };
    }
}

// logout function
export async function logoutApi(accessToken: string) {
    if (!accessToken) {
        return { success: false, error: 'Access token not found' };
    }

    try {
        const response = await fetch(`${USER_API_BASE_URL}/auth/logout`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${accessToken}`,
                'X-Request-ID': 'req-123456',
                'X-IP-Address': 'A random IPv4 address',
                'X-Device-ID': 'device-uuid-admin-123',
            },
        });

        const data = await response.json();

        if (!response.ok) {
            return {
                success: false,
                error:
                    data?.error ||
                    data?.message ||
                    `HTTP Error ${response.status}: ${JSON.stringify(data)}`,
            };
        }

        return { success: true, data };
    } catch (error) {
        if (error instanceof Error) {
            console.error('Network error during logout:', error.message);
            return { success: false, error: error.message };
        }
        console.error('Unknown error during logout:', error);
        return { success: false, error: 'Unknown error occurred during logout' };
    }
}

export async function removeCookie() {
    try {
        const cookieStore = await cookies();
        cookieStore.delete('refresh_token');
        return { success: true };
    } catch (error) {
        console.error('Error clearing refresh token cookie:', error);
        return { success: false, error: 'Failed to clear refresh token cookie' };
    }
}
