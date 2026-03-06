import { USER_API_BASE_URL } from '@/lib/config';

export interface UserSettings {
    user_id: string;
    username: string;
    email: string;
    phone: string;
    first_name?: string;
    last_name?: string;
    avatar_url?: string;
    timezone: string;
    language: string;
    currency: string;
    notifications: {
        email_notifications: boolean;
        sms_notifications: boolean;
        push_notifications: boolean;
        marketing_emails: boolean;
    };
    security: {
        two_factor_enabled: boolean;
        login_alerts_enabled: boolean;
        allowed_ips: string[];
        session_timeout: number;
    };
    preferences: {
        theme: 'light' | 'dark' | 'system';
        compact_mode: boolean;
        dashboard_layout: 'default' | 'compact' | 'detailed';
        auto_logout: boolean;
    };
    privacy: {
        profile_visibility: 'public' | 'private' | 'restricted';
        show_online_status: boolean;
        allow_direct_messages: boolean;
    };
    created_at: number;
    updated_at: number;
}

export interface UpdateUserSettingsParams {
    username?: string;
    email?: string;
    phone?: string;
    first_name?: string;
    last_name?: string;
    avatar_url?: string;
    timezone?: string;
    language?: string;
    currency?: string;
    notifications?: Partial<UserSettings['notifications']>;
    security?: Partial<UserSettings['security']>;
    preferences?: Partial<UserSettings['preferences']>;
    privacy?: Partial<UserSettings['privacy']>;
}

export interface FetchUserSettingsParams {
    userId: string;
}

export interface ChangePasswordParams {
    userId: string;
    current_password: string;
    new_password: string;
    confirm_password: string;
}

export interface EnableTwoFactorParams {
    userId: string;
    method: 'email' | 'sms' | 'app';
}

export interface TwoFactorSetupResponse {
    secret?: string; // for app-based 2FA
    qr_code?: string; // QR code URL for app setup
    backup_codes: string[];
    setup_token: string;
    timestamp: number;
    request_id: string;
}

export interface VerifyTwoFactorParams {
    userId: string;
    setup_token: string;
    verification_code: string;
}

export async function fetchUserSettings(
    { userId }: FetchUserSettingsParams,
    options?: {
        authToken?: string;
        requestId?: string;
    },
): Promise<UserSettings> {
    const headers: HeadersInit = {
        'Content-Type': 'application/json',
    };

    if (options?.authToken) {
        headers['Authorization'] = `Bearer ${options.authToken}`;
    }

    if (options?.requestId) {
        headers['X-Request-ID'] = options.requestId;
    }

    const res = await fetch(`${USER_API_BASE_URL}/members/${userId}/settings`, {
        headers,
    });

    if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to fetch user settings');
    }

    return res.json();
}

export async function updateUserSettings(
    userId: string,
    data: UpdateUserSettingsParams,
    options?: {
        authToken?: string;
        requestId?: string;
    },
): Promise<{ message: string; updated_fields: string[]; timestamp: number; request_id: string }> {
    const headers: HeadersInit = {
        'Content-Type': 'application/json',
    };

    if (options?.authToken) {
        headers['Authorization'] = `Bearer ${options.authToken}`;
    }

    if (options?.requestId) {
        headers['X-Request-ID'] = options.requestId;
    }

    const res = await fetch(`${USER_API_BASE_URL}/members/${userId}/settings`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify(data),
    });

    if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to update user settings');
    }

    return res.json();
}

export async function changePassword(
    { userId, current_password, new_password, confirm_password }: ChangePasswordParams,
    options?: {
        authToken?: string;
        requestId?: string;
    },
): Promise<{ message: string; timestamp: number; request_id: string }> {
    const headers: HeadersInit = {
        'Content-Type': 'application/json',
    };

    if (options?.authToken) {
        headers['Authorization'] = `Bearer ${options.authToken}`;
    }

    if (options?.requestId) {
        headers['X-Request-ID'] = options.requestId;
    }

    const res = await fetch(`${USER_API_BASE_URL}/members/${userId}/change-password`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
            current_password,
            new_password,
            confirm_password,
        }),
    });

    if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to change password');
    }

    return res.json();
}

export async function enableTwoFactor(
    { userId, method }: EnableTwoFactorParams,
    options?: {
        authToken?: string;
        requestId?: string;
    },
): Promise<TwoFactorSetupResponse> {
    const headers: HeadersInit = {
        'Content-Type': 'application/json',
    };

    if (options?.authToken) {
        headers['Authorization'] = `Bearer ${options.authToken}`;
    }

    if (options?.requestId) {
        headers['X-Request-ID'] = options.requestId;
    }

    const res = await fetch(`${USER_API_BASE_URL}/members/${userId}/2fa/enable`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ method }),
    });

    if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to enable two-factor authentication');
    }

    return res.json();
}

export async function verifyTwoFactor(
    { userId, setup_token, verification_code }: VerifyTwoFactorParams,
    options?: {
        authToken?: string;
        requestId?: string;
    },
): Promise<{ message: string; backup_codes: string[]; timestamp: number; request_id: string }> {
    const headers: HeadersInit = {
        'Content-Type': 'application/json',
    };

    if (options?.authToken) {
        headers['Authorization'] = `Bearer ${options.authToken}`;
    }

    if (options?.requestId) {
        headers['X-Request-ID'] = options.requestId;
    }

    const res = await fetch(`${USER_API_BASE_URL}/members/${userId}/2fa/verify`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
            setup_token,
            verification_code,
        }),
    });

    if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to verify two-factor authentication');
    }

    return res.json();
}

export async function disableTwoFactor(
    userId: string,
    options?: {
        authToken?: string;
        requestId?: string;
    },
): Promise<{ message: string; timestamp: number; request_id: string }> {
    const headers: HeadersInit = {
        'Content-Type': 'application/json',
    };

    if (options?.authToken) {
        headers['Authorization'] = `Bearer ${options.authToken}`;
    }

    if (options?.requestId) {
        headers['X-Request-ID'] = options.requestId;
    }

    const res = await fetch(`${USER_API_BASE_URL}/members/${userId}/2fa/disable`, {
        method: 'POST',
        headers,
    });

    if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to disable two-factor authentication');
    }

    return res.json();
}

export async function uploadAvatar(
    userId: string,
    file: File,
    options?: {
        authToken?: string;
        requestId?: string;
    },
): Promise<{ avatar_url: string; message: string; timestamp: number; request_id: string }> {
    const headers: HeadersInit = {};

    if (options?.authToken) {
        headers['Authorization'] = `Bearer ${options.authToken}`;
    }

    if (options?.requestId) {
        headers['X-Request-ID'] = options.requestId;
    }

    const formData = new FormData();
    formData.append('avatar', file);

    const res = await fetch(`${USER_API_BASE_URL}/members/${userId}/avatar`, {
        method: 'POST',
        headers,
        body: formData,
    });

    if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to upload avatar');
    }

    return res.json();
}

export async function deleteAvatar(
    userId: string,
    options?: {
        authToken?: string;
        requestId?: string;
    },
): Promise<{ message: string; timestamp: number; request_id: string }> {
    const headers: HeadersInit = {};

    if (options?.authToken) {
        headers['Authorization'] = `Bearer ${options.authToken}`;
    }

    if (options?.requestId) {
        headers['X-Request-ID'] = options.requestId;
    }

    const res = await fetch(`${USER_API_BASE_URL}/members/${userId}/avatar`, {
        method: 'DELETE',
        headers,
    });

    if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to delete avatar');
    }

    return res.json();
}

export function generateMockUserSettings(userId: string): UserSettings {
    return {
        user_id: userId,
        username: `user${userId.split('-').pop()}`,
        email: `user${userId.split('-').pop()}@example.com`,
        phone: `+1234567890`,
        first_name: 'John',
        last_name: 'Doe',
        avatar_url: `https://api.dicebear.com/7.x/avataaars/svg?seed=${userId}`,
        timezone: 'UTC',
        language: 'en',
        currency: 'USD',
        notifications: {
            email_notifications: true,
            sms_notifications: false,
            push_notifications: true,
            marketing_emails: false,
        },
        security: {
            two_factor_enabled: false,
            login_alerts_enabled: true,
            allowed_ips: [],
            session_timeout: 60,
        },
        preferences: {
            theme: 'system',
            compact_mode: false,
            dashboard_layout: 'default',
            auto_logout: true,
        },
        privacy: {
            profile_visibility: 'private',
            show_online_status: true,
            allow_direct_messages: true,
        },
        created_at: Date.now() - 86400000, // 1 day ago
        updated_at: Date.now() - 3600000, // 1 hour ago
    };
}

let mockUserSettings: Record<string, UserSettings> = {};

export function getMockUserSettings(userId: string): UserSettings {
    const key = `${userId}`;
    if (!mockUserSettings[key]) {
        mockUserSettings[key] = generateMockUserSettings(userId);
    }
    return mockUserSettings[key];
}

export function updateMockUserSettings(
    userId: string,
    updates: UpdateUserSettingsParams,
): UserSettings {
    const key = `${userId}`;
    const current = getMockUserSettings(userId);

    const updated = {
        ...current,
        ...updates,
        notifications: updates.notifications
            ? {
                  ...current.notifications,
                  ...updates.notifications,
              }
            : current.notifications,
        security: updates.security
            ? {
                  ...current.security,
                  ...updates.security,
              }
            : current.security,
        preferences: updates.preferences
            ? {
                  ...current.preferences,
                  ...updates.preferences,
              }
            : current.preferences,
        privacy: updates.privacy
            ? {
                  ...current.privacy,
                  ...updates.privacy,
              }
            : current.privacy,
        updated_at: Date.now(),
    };

    mockUserSettings[key] = updated;
    return updated;
}

// Utility function to clear all mock data (for testing)
export function clearMockUserSettings(): void {
    mockUserSettings = {};
}

// Utility function to get all mock settings (for debugging)
export function getAllMockUserSettings(): Record<string, UserSettings> {
    return { ...mockUserSettings };
}
