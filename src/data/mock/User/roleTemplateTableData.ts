interface RoleTemplate {
    template_id: string;
    template_name: string;
    description: string;
    created_at: number;
    created_by: string;
    updated_at: number;
    updated_by?: string;
}
interface CreateRoleData {
    description: string;
    permissions: string[];
    features: Record<string, boolean>;
    template_name: string;
}
const initializeRoleTemplates = [
    {
        template_id: 'template-550e8400-e29b-41d4',
        template_name: 'Access Control / Roles',
        description: 'Lorem Ipsum is simply dummy',
        created_at: Math.floor(Date.now() / 1000) - 86400,
        created_by: 'admin-super',
        updated_at: Math.floor(Date.now() / 1000) - 86400,
    },
    {
        template_id: 'template-660e8400-e29b-41d4',
        template_name: 'Operator Standard Access',
        description: 'Lorem Ipsum is simply dummy',
        created_at: Math.floor(Date.now() / 1000) - 76400,
        created_by: 'admin-super',
        updated_at: Math.floor(Date.now() / 1000) - 43200,
    },
    {
        template_id: 'template-770e8400-e29b-41d4',
        template_name: 'Manage User',
        description: 'Lorem Ipsum is simply dummy',
        created_at: Math.floor(Date.now() / 1000) - 66400,
        created_by: 'admin-super',
        updated_at: Math.floor(Date.now() / 1000) - 66400,
    },
    {
        template_id: 'template-880e8400-e29b-41d4',
        template_name: 'Settings / Configuration',
        description: 'Lorem Ipsum is simply dummy',
        created_at: Math.floor(Date.now() / 1000) - 56400,
        created_by: 'admin-super',
        updated_at: Math.floor(Date.now() / 1000) - 21600,
        updated_by: 'admin-456',
    },
    {
        template_id: 'template-990e8400-e29b-41d5',
        template_name: 'Content Administrator',
        description: 'Lorem Ipsum is simply dummy',
        created_at: Math.floor(Date.now() / 1000) - 46400,
        created_by: 'admin-super',
        updated_at: Math.floor(Date.now() / 1000) - 46400,
    },
];

export function getMockRoleTemplates(): RoleTemplate[] {
    return initializeRoleTemplates;
}

export function createMockRoleTemplate(templateData: CreateRoleData): RoleTemplate {
    const templates = initializeRoleTemplates;

    const newTemplate: RoleTemplate = {
        template_id: `template-${crypto.randomUUID()}`,
        template_name: templateData.template_name,
        description: templateData.description,
        created_at: Math.floor(Date.now() / 1000),
        created_by: 'admin-current',
        updated_at: Math.floor(Date.now() / 1000),
    };

    templates.push(newTemplate);
    return newTemplate;
}
