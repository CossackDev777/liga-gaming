export interface Permission {
    key: string;
    action: string;
    description: string;
    risk_level: 'LOW' | 'MEDIUM' | 'HIGH';
    dependencies: string[];
    category: string;
}

interface PermissionTemplate {
    template_id: string;
    template_name: string;
    description: string;
    created_at: number;
    created_by: string;
    updated_at: number;
    updated_by?: string;
}

interface CreateTemplateData {
    tenant_id: string;
    description: string;
    permissions: string[];
    features: Record<string, boolean>;
    template_name: string;
}

export interface PermissionCategory {
    category: string;
    description: string;
    permissions: Permission[];
}

declare global {
    var mockPermissionTemplateGlobalRecord: PermissionTemplate[] | undefined;
}

if (!globalThis.mockPermissionTemplateGlobalRecord) {
    globalThis.mockPermissionTemplateGlobalRecord = [];
}

let mockPermissionTemplates: PermissionTemplate[] = globalThis.mockPermissionTemplateGlobalRecord!;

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
                template_name: 'Sub Tenant 1',
                description: 'Full system access for super administrators',
                created_at: Math.floor(Date.now() / 1000) - 86400,
                created_by: 'admin-super',
                updated_at: Math.floor(Date.now() / 1000) - 86400,
            },
            {
                template_id: 'template-660e8400-e29b-41d4',
                template_name: 'Sub Tenant 2',
                description: 'Template for customer support team with limited access',
                created_at: Math.floor(Date.now() / 1000) - 76400,
                created_by: 'admin-super',
                updated_at: Math.floor(Date.now() / 1000) - 43200,
            },
            {
                template_id: 'template-770e8400-e29b-41d4',
                template_name: 'Sub Tenant 3',
                description: 'Financial operations with payment processing access',
                created_at: Math.floor(Date.now() / 1000) - 66400,
                created_by: 'admin-super',
                updated_at: Math.floor(Date.now() / 1000) - 66400,
            },
            {
                template_id: 'template-880e8400-e29b-41d4',
                template_name: 'Sub Tenant 4',
                description: 'Marketing operations with promotion management',
                created_at: Math.floor(Date.now() / 1000) - 56400,
                created_by: 'admin-super',
                updated_at: Math.floor(Date.now() / 1000) - 21600,
                updated_by: 'admin-456',
            },
            {
                template_id: 'template-990e8400-e29b-41d5',
                template_name: 'Sub Tenant 5',
                description: 'Operations team with system monitoring access',
                created_at: Math.floor(Date.now() / 1000) - 46400,
                created_by: 'admin-super',
                updated_at: Math.floor(Date.now() / 1000) - 46400,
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
        template_id: `template-${templateData.tenant_id}`,
        template_name: templateData.template_name,
        description: templateData.description,
        created_at: Math.floor(Date.now() / 1000),
        created_by: 'admin-current',
        updated_at: Math.floor(Date.now() / 1000),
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
        // updated_by: 'admin-current',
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
    const categories: Record<string, PermissionCategory> = {};

    systemPermissions.forEach((permission) => {
        if (!categories[permission.category]) {
            categories[permission.category] = {
                category: permission.category,
                description: getCategoryDescription(permission.category),
                permissions: [],
            };
        }
        categories[permission.category].permissions.push(permission);
    });

    return Object.values(categories).sort((a, b) => a.category.localeCompare(b.category));
}

function getCategoryDescription(category: string): string {
    const descriptions: Record<string, string> = {
        user: 'User management permissions',
        payment: 'Payment and financial permissions',
        ticket: 'Support ticket management permissions',
        report: 'Reporting and analytics permissions',
        admin: 'Admin management permissions',
        system: 'System monitoring permissions',
        audit: 'Audit and compliance permissions',
        promotion: 'Marketing and promotion permissions',
    };

    return descriptions[category] || `${category} permissions`;
}

export function validatePermissions(permissions: string[]): {
    valid: boolean;
    missingDependencies: string[];
} {
    const missingDependencies: string[] = [];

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
        valid: missingDependencies.length === 0,
        missingDependencies,
    };
}
