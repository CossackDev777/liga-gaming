import type { User } from '@/types/auth';

// Save authentication data
export const saveAuthToStorage = (
    accessToken: string,
    expiresAt: number,
    userId: string,
    user: User,
) => {
    if (typeof window === 'undefined') return;

    localStorage.setItem('access_token', accessToken);
    localStorage.setItem('expires_at', expiresAt.toString());
    localStorage.setItem('user_id', userId);
    localStorage.setItem('user', JSON.stringify(user));
};

// Clear authentication data
export const clearAuthFromStorage = () => {
    if (typeof window === 'undefined') return;

    localStorage.removeItem('access_token');
    localStorage.removeItem('expires_at');
    localStorage.removeItem('user_id');
    localStorage.removeItem('user');
};

// Get stored user object
export const getStoredUser = (): User | null => {
    if (typeof window === 'undefined') return null;

    const user = localStorage.getItem('user');

    try {
        return user ? (JSON.parse(user) as User) : null;
    } catch {
        return null;
    }
};

export const getAccessToken = (): string | null => {
    if (typeof window === 'undefined') return null;

    const token = localStorage.getItem('access_token');
    return token && token.trim() !== '' ? token : null;
};

export const getTokenExpiry = (): number | null => {
    if (typeof window === 'undefined') return null;

    const expiry = localStorage.getItem('expires_at');
    return expiry ? Number(expiry) : null;
};

export const isTokenExpired = (): boolean => {
    if (typeof window === 'undefined') return true;

    const expiry = getTokenExpiry();
    if (!expiry) return true;

    return Date.now() > expiry;
};

export const getTenantId = (): string => {
    if (typeof window === 'undefined') return '';

    const tenantId = localStorage.getItem('tenantId');

    if (!tenantId) {
        const user = getStoredUser();
        return user?.tenant_id || '';
    }

    return tenantId;
};

export const getAdminUserId = (): string | null => {
    if (typeof window === 'undefined') return null;

    const user = getStoredUser();
    return user?.id || null;
};
