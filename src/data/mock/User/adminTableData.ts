import { v4 as uuid } from 'uuid';

export interface Admin {
    admin_id: string;
    username: string;
    nickname: string;
    contact: {
        email: string;
        phone: string;
    };
    status: 'ACTIVE' | 'SUSPENDED';
    role: 'ADMIN' | 'SUPER_ADMIN';
    permission_template: {
        template_id: string;
        template_name: string;
        permissions_count?: number;
    };
    permissions: string[];
    balance: number;
    currency: string;
    whitelist_ips: string[];
    is_ip_whitelist_enabled: boolean;
    is_2fa_enabled: boolean;
    is_password_expired: boolean;
    password_changed_at: number;
    remarks: string;
    created_at: number;
    created_by: string;
    updated_at: number;
    updated_by: string;
    last_active_at: number;
    last_login_ip: string;
    active_sessions: number;
}

export interface AdminSession {
    session_id: string;
    ip_address: string;
    user_agent: string;
    device_info: {
        browser: string;
        browser_version: string;
        os: string;
        os_version: string;
        device: string;
    };
    location: {
        country: string;
        city: string;
    };
    created_at: number;
    last_activity: number;
    expires_at: number;
    is_mobile: boolean;
    is_suspicious: boolean;
}

export interface PermissionTemplate {
    template_id: string;
    template_name: string;
    permissions: string[];
    created_at: number;
    updated_at: number;
}

export interface CreateMockAdminData {
    username: string;
    nickname: string;
    contact: {
        email: string;
        phone: string;
    };
    currency?: string;
    permission_template_id?: string;
    whitelist_ips?: string[];
    is_ip_whitelist_enabled?: boolean;
    require_2fa?: boolean;
    remarks?: string;
}

export const SUPPORTED_CURRENCIES = [
    'USD',
    'EUR',
    'GBP',
    'JPY',
    'AUD',
    'CAD',
    'CHF',
    'CNY',
    'SEK',
    'NZD',
];

declare global {
    var mockAdminsGlobal: Admin[] | undefined;
    var mockAdminSessionsGlobal: Record<string, AdminSession[]> | undefined;
    var mockPermissionTemplatesGlobal: PermissionTemplate[] | undefined;
}

if (!globalThis.mockAdminsGlobal) {
    globalThis.mockAdminsGlobal = [];
}

if (!globalThis.mockAdminSessionsGlobal) {
    globalThis.mockAdminSessionsGlobal = {};
}

if (!globalThis.mockPermissionTemplatesGlobal) {
    globalThis.mockPermissionTemplatesGlobal = [];
}

let mockAdmins = globalThis.mockAdminsGlobal;
const mockAdminSessions = globalThis.mockAdminSessionsGlobal;
const mockPermissionTemplates = globalThis.mockPermissionTemplatesGlobal;

function initializePermissionTemplates() {
    if (mockPermissionTemplates.length === 0) {
        mockPermissionTemplates.push(
            {
                template_id: '7cc996ca-5906-44b3-b7e3-72d8e59c7dd2',
                template_name: 'Finance Admin',
                permissions: [
                    'user:view',
                    'user:update',
                    'payment:view',
                    'payment:process',
                    'report:view',
                ],
                created_at: Date.now() - 86400000,
                updated_at: Date.now() - 86400000,
            },
            {
                template_id: 'a175a437-e488-46de-be57-ad6f0fdd2566',
                template_name: 'Support Admin',
                permissions: [
                    'user:view',
                    'user:update',
                    'ticket:view',
                    'ticket:create',
                    'ticket:update',
                ],
                created_at: Date.now() - 86400000,
                updated_at: Date.now() - 86400000,
            },
            {
                template_id: 'f898d35a-3fdd-4dde-ae57-4c9c21b0162a',
                template_name: 'Marketing Admin',
                permissions: [
                    'user:view',
                    'promotion:view',
                    'promotion:create',
                    'promotion:update',
                    'report:view',
                ],
                created_at: Date.now() - 86400000,
                updated_at: Date.now() - 86400000,
            },
            // {
            //     template_id: 'template-880e8400-e29b-41d4',
            //     template_name: 'Operations Admin',
            //     permissions: [
            //         'user:view',
            //         'user:update',
            //         'admin:view',
            //         'system:view',
            //         'audit:view',
            //     ],
            //     created_at: Date.now() - 86400000,
            //     updated_at: Date.now() - 86400000,
            // },
        );
    }
}

export function getMockAdmins(): Admin[] {
    initializePermissionTemplates();

    if (mockAdmins.length === 0) {
        mockAdmins = Array.from({ length: 15 }).map((_, i) => {
            const adminId = `admin-${i + 1}`;
            const statuses: ('ACTIVE' | 'SUSPENDED')[] = ['ACTIVE', 'SUSPENDED'];
            const roles: ('ADMIN' | 'SUPER_ADMIN')[] = ['ADMIN', 'SUPER_ADMIN'];
            const currencies = SUPPORTED_CURRENCIES;
            const template = mockPermissionTemplates[i % mockPermissionTemplates.length];

            return {
                admin_id: adminId,
                username: `admin${i + 1}`,
                nickname: `Admin User ${i + 1}`,
                contact: {
                    email: `admin${i + 1}@example.com`,
                    phone: `+123456789${i}`,
                },
                status: statuses[i % statuses.length],
                role: i === 0 ? 'SUPER_ADMIN' : roles[i % 2],
                permission_template: {
                    template_id: template.template_id,
                    template_name: template.template_name,
                    permissions_count: template.permissions.length,
                },
                permissions: template.permissions,
                balance: 10000 + i * 5000,
                currency: currencies[i % currencies.length],
                whitelist_ips: [`192.168.1.${100 + i}`],
                is_ip_whitelist_enabled: Math.random() > 0.5,
                is_2fa_enabled: Math.random() > 0.3,
                is_password_expired: Math.random() > 0.8,
                password_changed_at: Date.now() - i * 1000000,
                remarks: `Admin ${i + 1} with ${template.template_name} permissions`,
                created_at: Date.now() - i * 10000000,
                created_by: 'admin-super',
                updated_at: Date.now() - i * 5000000,
                updated_by: i % 3 === 0 ? 'admin-self' : 'admin-super',
                last_active_at: Date.now() - i * 1000000,
                last_login_ip: `192.168.1.${100 + i}`,
                active_sessions: Math.floor(Math.random() * 3) + 1,
            };
        });
    }
    return mockAdmins;
}

export function getMockAdminById(adminId: string): Admin | null {
    const admins = getMockAdmins();
    return admins.find((admin) => admin.admin_id === adminId) || null;
}

export function updateMockAdmin(adminId: string, updates: Partial<Admin>): Admin | null {
    const admins = getMockAdmins();
    const index = admins.findIndex((a) => a.admin_id === adminId);
    if (index === -1) return null;

    admins[index] = {
        ...admins[index],
        ...updates,
        updated_at: Date.now(),
        updated_by: 'admin-current',
    };
    return admins[index];
}

export function deleteMockAdmin(adminId: string): boolean {
    const admins = getMockAdmins();
    const index = admins.findIndex((a) => a.admin_id === adminId);
    if (index === -1) return false;

    admins.splice(index, 1);
    return true;
}

export function createMockAdmin(adminData: CreateMockAdminData): Admin {
    const admins = getMockAdmins();
    const template = mockPermissionTemplates.find(
        (t) => t.template_id === adminData.permission_template_id,
    );

    const newAdmin: Admin = {
        admin_id: uuid(),
        username: adminData.username,
        nickname: adminData.nickname,
        contact: adminData.contact,
        status: 'ACTIVE',
        role: 'ADMIN',
        permission_template: template
            ? {
                  template_id: template.template_id,
                  template_name: template.template_name,
                  permissions_count: template.permissions.length,
              }
            : {
                  template_id: adminData.permission_template_id || '',
                  template_name: 'Unknown Template',
                  permissions_count: 0,
              },
        permissions: template?.permissions || [],
        balance: 0,
        currency: adminData.currency || 'USD',
        whitelist_ips: adminData.whitelist_ips || [],
        is_ip_whitelist_enabled: adminData.is_ip_whitelist_enabled || false,
        is_2fa_enabled: adminData.require_2fa || false,
        is_password_expired: false,
        password_changed_at: Math.floor(Date.now() / 1000),
        remarks: adminData.remarks || '',
        created_at: Math.floor(Date.now() / 1000),
        created_by: 'admin-current',
        updated_at: Math.floor(Date.now() / 1000),
        updated_by: 'admin-current',
        last_active_at: Math.floor(Date.now() / 1000),
        last_login_ip: '',
        active_sessions: 0,
    };

    admins.push(newAdmin);
    return newAdmin;
}

export function getMockAdminSessions(adminId: string): AdminSession[] {
    if (!mockAdminSessions[adminId]) {
        const sessionCount = (Math.abs(hashCode(adminId)) % 3) + 1;

        mockAdminSessions[adminId] = Array.from({ length: sessionCount }).map((_, i) => {
            const sessionSeed = `${adminId}-${i}`;
            const sessionId = `sess-${hashCode(sessionSeed).toString(16).slice(-8)}-${i}`;

            return {
                session_id: sessionId,
                ip_address: `192.168.1.${100 + i}`,
                user_agent: `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/96.0.4664.110 Safari/537.36`,
                device_info: {
                    browser: 'Chrome',
                    browser_version: '96.0.4664.110',
                    os: 'Windows',
                    os_version: '10',
                    device: 'Desktop',
                },
                location: {
                    country: 'US',
                    city: 'New York',
                },
                created_at: Date.now() - i * 1000000,
                last_activity: Date.now() - i * 100000,
                expires_at: Date.now() + 3600000,
                is_mobile: hashCode(sessionSeed) % 10 > 7,
                is_suspicious: hashCode(sessionSeed) % 10 > 9,
            };
        });
    }
    return mockAdminSessions[adminId];
}

function hashCode(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = (hash << 5) - hash + char;
        hash = hash & hash;
    }
    return Math.abs(hash);
}

export function terminateAdminSession(adminId: string, sessionId: string): boolean {
    console.log('Terminating session:', {
        adminId,
        sessionId,
        availableSessions: mockAdminSessions[adminId],
    });

    const sessions = getMockAdminSessions(adminId);
    const index = sessions.findIndex((s) => s.session_id === sessionId);

    console.log('Found session at index:', index);

    if (index === -1) {
        console.log(
            'Session not found. Available session IDs:',
            sessions.map((s) => s.session_id),
        );
        return false;
    }

    sessions.splice(index, 1);
    return true;
}

export function getMockPermissionTemplates(): PermissionTemplate[] {
    initializePermissionTemplates();
    return mockPermissionTemplates;
}
