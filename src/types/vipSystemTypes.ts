export interface page_nameType {
    page_name: 'FAQ' | 'Terms';
}
export interface vip_tierType {
    vip_tier: 'BRONZE' | 'SILVER' | 'GOLD' | 'PLATINUM' | 'BLACK';
}
export interface VipSystem {
    vip_config_id: string;
    tenant_id: boolean;
    page_name: 'FAQ' | 'Terms';
    vip_tier: 'BRONZE' | 'SILVER' | 'GOLD' | 'PLATINUM' | 'BLACK';
    page_id: string;
    meta_title: string;
    meta_description: string;
    status: 'ACTIVE' | 'INACTIVE';
    created_by: string;
    updated_by: string;
    created_at: number;
    updated_at: number;
}
export interface GetVipSystemsResponse {
    results: VipSystem[];
    page: number;
    page_size: number;
    total_count: number;
    total_pages: number;
}
export interface GetVipSystemsParams {
    page_name: page_nameType[];
    vip_tier: vip_tierType[];
    page: number;
    page_size: number;
}
export interface CmsVipSystemFormValues {
    page_name?: string;
    page_id: string;
    vip_tier: string;
    languages: string[];
    selectedLanguage: string;
    title: Record<string, string>;
    content: Record<string, string>;
}
export interface CmsVipSystemEditFormValues {
    page_name?: string;
    page_id: string;
    vip_tier: string;
    status: 'ACTIVE' | 'INACTIVE';
    languages: string[];
    selectedLanguage: string;
    title: Record<string, string>;
    content: Record<string, string>;
}
export interface translations {
    language_code: string;
    title: string;
    content: string;
}
export interface AddVipSystemRequest {
    page_name?: string;
    vip_tier: string;
    page_id: string;
    tenant_id: boolean;
    status: string;
    create_by: string;
    meta_title: Record<string, string>;
    meta_description: Record<string, string>;
    translations: {
        language_code: string;
        title: Record<string, string>;
        content: Record<string, string>;
    };
}
export interface UpdateVipSystemRequest {
    status: string;
    updated_by: string;
    translations: {
        language_code: string;
        title: Record<string, string>;
        content: Record<string, string>;
    };
    meta_title: Record<string, string>;
    meta_description: Record<string, string>;
}
