export interface Theme {
    id: string;
    name: string;
    description: string;
    application_endpoint: string;
    created_at: number;
    updated_at: number;
}
export interface ThemeAllType {
    id: string;
    name: string;
    description: string;
    status: 'active' | 'inactive';
    application_endpoint: string;
    created_at: number;
    updated_at: number;
}
export interface ThemeManagementTableDataInterface {
    themes: Theme[];
}
export interface ThemeData {
    items: Theme[];
    page: number;
    page_size: number;
    total_count: number;
    total_pages: number;
}
export interface ThemeDataType {
    id?: string;
    name?: string;
    description?: string;
    cloudfront_distribution_id?: string;
    cloudfront_origin_domain?: string;
}
export interface ThemeModalState {
    isOpen: boolean;
    mode: 'add' | 'edit';
    loading?: boolean;
    isDirty?: boolean;
    error?: string | null;
    themeData: ThemeDataType;
}
export interface AddThemeResponse {
    id: string;
    name: string;
    status: string;
    message: string;
    cloudfront_url: string;
    created_at: number;
}
export interface AddThemeRequest {
    name: string;
    description: string;
    cloudfront_distribution_id: string;
    cloudfront_origin_domain: string;
    cache_behaviors?: object;
}
export interface ThemeFullInfoType {
    id: string;
    name: string;
    description: string;
    status: 'active' | 'inactive';
    version: string;
    cloudfront_origin_domain: string;
    cloudfront_distribution_id: string;
    created_at: number;
    updated_at: number;
}
export interface ThemeConfigurationState {
    themeId: string;
    isDirty: boolean;
    isOnBack: boolean;
}
export interface ThemeById {
    id: string;
    name: string;
    description: string;
    status: string;
    version: string;
    cloudfront_origin_domain: string;
    cloudfront_distribution_id: string;
    created_at: number;
    updated_at: number;
}
export interface ThemeDeleteResponse {
    id: string;
    name: string;
    status: string;
    message: string;
    cloudfront_cleanup: boolean;
    deleted_at: number;
    deleted_by: string;
}
export interface ThemeEditResponse {
    id: string;
    name: string;
    description: string;
    status: string;
    message: string;
    changes_applied: string[];
    cache_invalidation_id: string;
    updated_at: number;
}
export interface ThemeEditRequest {
    description: string;
    cloudfront_origin_domain: string;
}
export interface ThemeAddResponse {
    id: string;
    name: string;
    description: string;
    status: string;
    message: string;
    cloudfront_url: string;
    created_at: number;
}
export interface SystemAccessEditResponse {
    tenant_id: string;
    system_access: Record<string, boolean>;
    validation_warnings: string[];
    updated_at: number;
    updated_by: string;
}
