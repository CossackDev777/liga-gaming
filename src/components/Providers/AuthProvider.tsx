'use client';

import React, {
    createContext,
    useContext,
    useState,
    ReactNode,
    useEffect,
    useCallback,
} from 'react';
import { removeCookie, loginApi, logoutApi } from '@/services/authService/authService';
import type { LoginPayload, LoginApiResponse, User, LoginResult } from '@/types/auth';

import {
    saveAuthToStorage,
    clearAuthFromStorage,
    getStoredUser,
    getAccessToken,
    isTokenExpired,
} from '@/utils/authStorage';
import { useRouter, usePathname } from 'next/navigation';

interface AuthContextType {
    user: User | null;
    tenantId: string | null;
    isAuthenticated: boolean;
    login: (payload: LoginPayload) => Promise<LoginResult>;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [isReady, setIsReady] = useState(false);

    const router = useRouter();
    const pathname = usePathname();
    const locale = pathname.split('/')[1];

    // Load user from storage on first load
    useEffect(() => {
        const storedUser = getStoredUser();
        if (storedUser) setUser(storedUser);
        setIsReady(true);
    }, []);

    // Login
    const login = async (payload: LoginPayload): Promise<LoginResult> => {
        const result = await loginApi(payload);

        if (!result.success) {
            return { success: false, error: result.error || 'Login failed' };
        }

        const data: LoginApiResponse = result.data;

        if (data.status !== 'LOGIN_SUCCESS') {
            return { success: false, error: data.message };
        }

        const userData: User = {
            id: data.user_id,
            username: data.username,
            tenant_id: data.tenant_id,
            role_name: data.role_name,
            is_admin: data.is_admin,
            permissions: data.permissions,
        };

        saveAuthToStorage(data.access_token, data.expires_at, data.user_id, userData);
        setUser(userData);

        return { success: true };
    };

    // Logout function
    const logout = useCallback(async () => {
        const token = getAccessToken();
        try {
            if (token) await logoutApi(token);
        } catch (err) {
            console.error('Server logout failed:', err);
        }
        try {
            await removeCookie();
        } catch (err) {
            console.error('Failed to clear server cookie:', err);
        }

        clearAuthFromStorage();
        setUser(null);
        router.replace(`/${locale}/login`);
    }, [locale, router]);

    // Check token on load
    useEffect(() => {
        if (!isReady) return;

        const token = getAccessToken();
        const expired = token && isTokenExpired();

        if (!token || expired) {
            logout();
            return;
        }

        const storedUser = getStoredUser();
        if (storedUser && !user) {
            setUser(storedUser);
        }
    }, [isReady, logout, user]);

    // Sync logout across tabs
    useEffect(() => {
        const handler = () => {
            const token = getAccessToken();
            if (!token && user) {
                logout();
            }
        };

        window.addEventListener('storage', handler);
        return () => window.removeEventListener('storage', handler);
    }, [user, logout]);

    // Auto-redirect authenticated user away from login page
    useEffect(() => {
        if (!isReady) return;

        const isLoginPage = pathname.endsWith('/login');
        const token = getAccessToken();

        if (token && !isTokenExpired() && isLoginPage) {
            router.replace(`/${locale}`);
        }
    }, [pathname, isReady, router, locale]);

    return (
        <AuthContext.Provider
            value={{
                user,
                tenantId: user?.tenant_id || null,
                isAuthenticated: !!user,
                login,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) throw new Error('useAuth must be used inside AuthProvider');
    return context;
};

export const getTenantId = (): string | null => {
    const user = getStoredUser();
    return user?.tenant_id || null;
};
