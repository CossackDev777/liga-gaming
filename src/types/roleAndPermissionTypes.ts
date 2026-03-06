export interface RoleAndPermissionTemplate {
    template_id: string;
    template_name: string;
    description: string;
    permissions?: string[];
    features?: Record<string, boolean>;
    created_at: number;
    created_by: string;
    updated_at: number;
    updated_by?: string;
}
export interface TemplateById {
    template_id: string;
    template_name: string;
    description: string;
    categories?: {
        category: string;
        features: {
            feature_id: string;
            feature_code: string;
            feature_name: string;
            is_allowed: boolean;
            permission_keys: string[];
        }[];
    }[];
    created_at: number;
    created_by: string;
    updated_at: number;
    updated_by?: string;
}
