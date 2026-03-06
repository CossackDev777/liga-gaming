import { v4 as uuid } from 'uuid';

import { PermissionCategory } from '@/components/Modal/PermissionTemplate/permissionTemplateModal';

export interface Permission {
    key: string;
    action: string;
    description: string;
    risk_level: 'LOW' | 'MEDIUM' | 'HIGH';
    dependencies: string[];
    category: string;
}

export interface PermissionTemplate {
    template_id: string;
    template_name: string;
    description: string;
    permissions: string[];
    created_at: number;
    created_by: string;
    updated_at: number;
    updated_by?: string;
    remarks?: string;
    admin_count?: number;
}

interface CreateTemplateData {
    template_name: string;
    description: string;
    permissions: string[];
    remarks?: string;
}

declare global {
    var mockPermissionTemplatesGlobalRecord: PermissionTemplate[] | undefined;
}

if (!globalThis.mockPermissionTemplatesGlobalRecord) {
    globalThis.mockPermissionTemplatesGlobalRecord = [];
}

let mockPermissionTemplates: PermissionTemplate[] = globalThis.mockPermissionTemplatesGlobalRecord!;

const systemPermissions: Permission[] = [
    {
        key: 'user:view',
        action: 'view',
        description: 'View user profiles and list',
        risk_level: 'LOW',
        dependencies: [],
        category: 'user',
    },
    {
        key: 'user:create',
        action: 'create',
        description: 'Create new user accounts',
        risk_level: 'MEDIUM',
        dependencies: ['user:view'],
        category: 'user',
    },
    {
        key: 'user:update',
        action: 'update',
        description: 'Update user information',
        risk_level: 'MEDIUM',
        dependencies: ['user:view'],
        category: 'user',
    },
    {
        key: 'user:delete',
        action: 'delete',
        description: 'Delete user accounts',
        risk_level: 'HIGH',
        dependencies: ['user:view', 'user:update'],
        category: 'user',
    },
    {
        key: 'user:update_status',
        action: 'update_status',
        description: 'Change user account status',
        risk_level: 'HIGH',
        dependencies: ['user:view', 'user:update'],
        category: 'user',
    },
    {
        key: 'user:view_tags',
        action: 'view_tags',
        description: 'View user tags and labels',
        risk_level: 'LOW',
        dependencies: ['user:view'],
        category: 'user',
    },
    {
        key: 'user:update_tags',
        action: 'update_tags',
        description: 'Update user tags and labels',
        risk_level: 'MEDIUM',
        dependencies: ['user:view', 'user:view_tags'],
        category: 'user',
    },
    {
        key: 'user:view_remarks',
        action: 'view_remarks',
        description: 'View internal user remarks',
        risk_level: 'MEDIUM',
        dependencies: ['user:view'],
        category: 'user',
    },

    {
        key: 'payment:view',
        action: 'view',
        description: 'View payment transactions',
        risk_level: 'LOW',
        dependencies: [],
        category: 'payment',
    },
    {
        key: 'payment:process',
        action: 'process',
        description: 'Process payments and withdrawals',
        risk_level: 'HIGH',
        dependencies: ['payment:view'],
        category: 'payment',
    },
    {
        key: 'payment:refund',
        action: 'refund',
        description: 'Process refunds',
        risk_level: 'HIGH',
        dependencies: ['payment:view', 'payment:process'],
        category: 'payment',
    },
    {
        key: 'payment:view_history',
        action: 'view_history',
        description: 'View payment history and details',
        risk_level: 'MEDIUM',
        dependencies: ['payment:view'],
        category: 'payment',
    },

    {
        key: 'ticket:view',
        action: 'view',
        description: 'View support tickets',
        risk_level: 'LOW',
        dependencies: [],
        category: 'ticket',
    },
    {
        key: 'ticket:create',
        action: 'create',
        description: 'Create new support tickets',
        risk_level: 'LOW',
        dependencies: ['ticket:view'],
        category: 'ticket',
    },
    {
        key: 'ticket:update',
        action: 'update',
        description: 'Update ticket information',
        risk_level: 'MEDIUM',
        dependencies: ['ticket:view'],
        category: 'ticket',
    },
    {
        key: 'ticket:close',
        action: 'close',
        description: 'Close support tickets',
        risk_level: 'MEDIUM',
        dependencies: ['ticket:view', 'ticket:update'],
        category: 'ticket',
    },

    {
        key: 'report:view',
        action: 'view',
        description: 'View basic reports',
        risk_level: 'LOW',
        dependencies: [],
        category: 'report',
    },
    {
        key: 'report:view_user',
        action: 'view_user',
        description: 'View user-related reports',
        risk_level: 'MEDIUM',
        dependencies: ['report:view', 'user:view'],
        category: 'report',
    },
    {
        key: 'report:view_payment',
        action: 'view_payment',
        description: 'View payment reports',
        risk_level: 'HIGH',
        dependencies: ['report:view', 'payment:view'],
        category: 'report',
    },

    {
        key: 'admin:view',
        action: 'view',
        description: 'View admin accounts',
        risk_level: 'MEDIUM',
        dependencies: [],
        category: 'admin',
    },
    {
        key: 'admin:manage_permissions',
        action: 'manage_permissions',
        description: 'Manage permission templates and assignments',
        risk_level: 'HIGH',
        dependencies: ['admin:view'],
        category: 'admin',
    },

    {
        key: 'system:view',
        action: 'view',
        description: 'View system information',
        risk_level: 'MEDIUM',
        dependencies: [],
        category: 'system',
    },
    {
        key: 'audit:view',
        action: 'view',
        description: 'View audit logs',
        risk_level: 'HIGH',
        dependencies: [],
        category: 'audit',
    },

    {
        key: 'promotion:view',
        action: 'view',
        description: 'View promotions and campaigns',
        risk_level: 'LOW',
        dependencies: [],
        category: 'promotion',
    },
    {
        key: 'promotion:create',
        action: 'create',
        description: 'Create new promotions',
        risk_level: 'MEDIUM',
        dependencies: ['promotion:view'],
        category: 'promotion',
    },
    {
        key: 'promotion:update',
        action: 'update',
        description: 'Update existing promotions',
        risk_level: 'MEDIUM',
        dependencies: ['promotion:view'],
        category: 'promotion',
    },
];

function initializePermissionTemplates(): void {
    if (mockPermissionTemplates.length === 0) {
        mockPermissionTemplates = [
            {
                template_id: 'template-550e8400-e29b-41d4',
                template_name: 'Master Administrator',
                description: 'Full system access for super administrators',
                permissions: systemPermissions.map((p) => p.key),
                created_at: Math.floor(Date.now() / 1000) - 86400,
                created_by: 'admin-super',
                updated_at: Math.floor(Date.now() / 1000) - 86400,
                remarks: 'Master admin template with full access',
                admin_count: 2,
            },
            {
                template_id: 'template-660e8400-e29b-41d4',
                template_name: 'Customer Support',
                description: 'Template for customer support team with limited access',
                permissions: [
                    'user:view',
                    'user:update',
                    'user:view_tags',
                    'user:update_tags',
                    'payment:view',
                    'ticket:view',
                    'ticket:create',
                    'ticket:update',
                    'report:view_user',
                ],
                created_at: Math.floor(Date.now() / 1000) - 76400,
                created_by: 'admin-super',
                updated_at: Math.floor(Date.now() / 1000) - 43200,
                updated_by: 'admin-123',
                remarks: 'CS team template - no financial permissions',
                admin_count: 5,
            },
            {
                template_id: 'template-770e8400-e29b-41d4',
                template_name: 'Finance Team',
                description: 'Financial operations with payment processing access',
                permissions: [
                    'user:view',
                    'payment:view',
                    'payment:process',
                    'payment:refund',
                    'payment:view_history',
                    'report:view',
                    'report:view_payment',
                ],
                created_at: Math.floor(Date.now() / 1000) - 66400,
                created_by: 'admin-super',
                updated_at: Math.floor(Date.now() / 1000) - 66400,
                remarks: 'Finance team with payment processing rights',
                admin_count: 3,
            },
            {
                template_id: 'template-880e8400-e29b-41d4',
                template_name: 'Marketing Team',
                description: 'Marketing operations with promotion management',
                permissions: [
                    'user:view',
                    'promotion:view',
                    'promotion:create',
                    'promotion:update',
                    'report:view',
                    'report:view_user',
                ],
                created_at: Math.floor(Date.now() / 1000) - 56400,
                created_by: 'admin-super',
                updated_at: Math.floor(Date.now() / 1000) - 21600,
                updated_by: 'admin-456',
                remarks: 'Marketing team template',
                admin_count: 4,
            },
            {
                template_id: 'template-990e8400-e29b-41d4',
                template_name: 'Operations Manager',
                description: 'Operations team with system monitoring access',
                permissions: [
                    'user:view',
                    'user:update',
                    'admin:view',
                    'system:view',
                    'audit:view',
                    'report:view',
                ],
                created_at: Math.floor(Date.now() / 1000) - 46400,
                created_by: 'admin-super',
                updated_at: Math.floor(Date.now() / 1000) - 46400,
                remarks: 'Operations monitoring template',
                admin_count: 2,
            },
        ];
    }
}

export function getMockPermissionTemplates(): PermissionTemplate[] {
    initializePermissionTemplates();
    return mockPermissionTemplates;
}

export function getMockPermissionTemplateById(templateId: string): PermissionTemplate | null {
    const templates = getMockPermissionTemplates();
    return templates.find((template) => template.template_id === templateId) || null;
}

export function createMockPermissionTemplate(templateData: CreateTemplateData): PermissionTemplate {
    const templates = getMockPermissionTemplates();

    const newTemplate: PermissionTemplate = {
        template_id: `template-${uuid().slice(0, 18)}`,
        template_name: templateData.template_name,
        description: templateData.description,
        permissions: templateData.permissions,
        created_at: Math.floor(Date.now() / 1000),
        created_by: 'admin-current',
        updated_at: Math.floor(Date.now() / 1000),
        remarks: templateData.remarks || '',
        admin_count: 0,
    };

    templates.push(newTemplate);
    return newTemplate;
}

export function updateMockPermissionTemplate(
    templateId: string,
    updates: Partial<PermissionTemplate>,
): PermissionTemplate | null {
    const templates = getMockPermissionTemplates();
    const index = templates.findIndex((t) => t.template_id === templateId);

    if (index === -1) return null;

    templates[index] = {
        ...templates[index],
        ...updates,
        updated_at: Math.floor(Date.now() / 1000),
        updated_by: 'admin-current',
    };

    return templates[index];
}

export function deleteMockPermissionTemplate(templateId: string): boolean {
    const templates = getMockPermissionTemplates();
    const index = templates.findIndex((t) => t.template_id === templateId);

    if (index === -1) return false;

    templates.splice(index, 1);
    return true;
}

export function getMockAvailablePermissions(): PermissionCategory[] {
    const categories: PermissionCategory[] = [
        {
            category: 'User Management',
            description: 'User management permissions',
            features: [
                {
                    feature_id: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
                    feature_code: 'user_profile',
                    feature_name: 'User Profile Management',
                    feature_level: 1,
                    is_allow: true,
                    is_approvable: false,
                    sort_order: 1,
                    actions: [
                        {
                            action: 'read',
                            permission_key: 'user:view',
                            action_id: 'action-uuid-1',
                            is_default: true,
                            sort_order: 0,
                        },
                        {
                            action: 'update',
                            permission_key: 'user:update',
                            action_id: 'action-uuid-2',
                            is_default: false,
                            sort_order: 1,
                        },
                    ],
                },
                {
                    feature_id: 'a1b2c3d4-e5f6-7890-abcd-ef1234567891',
                    feature_code: 'user_account',
                    feature_name: 'User Account Management',
                    feature_level: 1,
                    is_allow: true,
                    is_approvable: false,
                    sort_order: 1,
                    actions: [
                        {
                            action: 'read',
                            permission_key: 'user:view',
                            action_id: 'action-uuid-3',
                            is_default: true,
                            sort_order: 0,
                        },
                    ],
                },
            ],
        },
        {
            category: 'payment',
            description: 'Payment and financial permissions',
            features: [
                {
                    feature_id: 'a1b2c3d4-e5f6-7890-abcd-ef1234567892',
                    feature_code: 'payment_transaction',
                    feature_name: 'Payment Transaction',
                    feature_level: 1,
                    is_allow: true,
                    is_approvable: true,
                    sort_order: 1,
                    actions: [
                        {
                            action: 'read',
                            permission_key: 'payment:view',
                            action_id: 'action-uuid-4',
                            is_default: true,
                            sort_order: 0,
                        },
                        {
                            action: 'update',
                            permission_key: 'payment:process',
                            action_id: 'action-uuid-5',
                            is_default: true,
                            sort_order: 1,
                        },
                    ],
                },
            ],
        },
    ];
    return categories;
}

export function validatePermissions(permissions: string[]): {
    valid: boolean;
    invalidPermissions: string[];
    missingDependencies: string[];
} {
    const invalidPermissions: string[] = [];
    const missingDependencies: string[] = [];
    const validPermissionKeys = systemPermissions.map((p) => p.key);

    permissions.forEach((permission) => {
        if (!validPermissionKeys.includes(permission)) {
            invalidPermissions.push(permission);
        }
    });

    permissions.forEach((permission) => {
        const permissionObj = systemPermissions.find((p) => p.key === permission);
        if (permissionObj) {
            permissionObj.dependencies.forEach((dependency) => {
                if (!permissions.includes(dependency)) {
                    missingDependencies.push(`${permission} requires ${dependency}`);
                }
            });
        }
    });

    return {
        valid: invalidPermissions.length === 0 && missingDependencies.length === 0,
        invalidPermissions,
        missingDependencies,
    };
}
