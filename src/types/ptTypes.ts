export interface PtTemplate {
    id: string;
    name: string;
    description: string;
    pt_percentage_by_category: Record<
        string,
        {
            provider: string;
            provider_name: string;
            pt_percentage: number;
        }[]
    >;
    created_at: number;
    updated_at: number;
}
export interface PtManagementTableDataType {
    id: string;
    name: string;
    description: string;
    pt_percentage_by_category: Record<
        string,
        {
            provider: string;
            provider_name: string;
            pt_percentage: number;
        }[]
    >;
    created_at: number;
    updated_at: number;
}
export interface PtTemplateFullInfoType {
    tenant_id: string;
    tenant_name: string;
    tenant_type: string;
    applied_template: {
        id: string;
        name: string;
    };
    pt_percentage_by_category: Record<
        string,
        {
            provider: string;
            provider_name: string;
            pt_percentage: number;
        }[]
    >;
}
export interface ProviderPT {
    provider: string;
    provider_name: string;
    pt_percentage: number;
}
type PTPercentageByCategory = Record<string, ProviderPT[]>;
export interface PtTemplateConfigType {
    tenant_id: string;
    tenant_name: string;
    tenant_type: string;
    description: string;
    applied_template: {
        id: string;
        name: string;
    };
    pt_percentage_by_category: PTPercentageByCategory;
}
export interface PtTemplateEditConfigType {
    id: string;
    name: string;
    description: string;
    applicatioin_endpoint: string;
    created_at: number;
    updated_at: number;
    pt_percentage_by_category: PTPercentageByCategory;
}
export interface PtTemplateModalState {
    isOpen: boolean;
    ptTemplateModal: string;
    loading: boolean;
    ptTemplateConfigData: PtTemplateConfigType;
}
export interface PtTemplateManagementModalState {
    isOpen: boolean;
    ptTemplateModal: string;
    isDirty: boolean;
    loading: boolean;
    isAddPtTemplate: boolean;
    ptTemplateEditConfigData: PtTemplateEditConfigType;
}
export interface PtRequestType {
    name: string;
    description: string;
    pt_percentage_by_category: Record<
        string,
        {
            provider: string;
            provider_name: string;
            pt_percentage: number;
        }[]
    >;
}
export interface PtResponeType {
    id: string;
    name: string;
    description: string;
    pt_percentage_by_category: Record<
        string,
        {
            provider: string;
            provider_name: string;
            pt_percentage: number;
        }[]
    >;
    updated_at: number;
}
export interface PtManagementTableDataInterface {
    ptTemplates: PtTemplate[];
}
export interface Category {
    category_code: string;
    category_name: string;
}
export interface Provider {
    provider: string;
    provider_name: string;
    status: 'ACTIVE' | 'INACTIVE';
}
export interface ProviderByCategory {
    category: {
        category_code: string;
        category_name: string;
    };
    providers: Provider[];
}
export interface ProvidersByCategoryResponse {
    providers_by_category: Record<string, Provider[]>;
}
export interface FetchPtTemplateResult {
    ptTemplates: PtTemplate[];
    page: number;
    total_pages: number;
    total_count: number;
}
export interface FetchPtTemplateParams {
    tenantId: string;
    page?: number;
    pageSize?: number;
    search?: string;
}
export interface ListItemBase {
    template_id: string;
    template_name: string;
    description: string;
    created_at: string | number;
    created_by: string;
    updated_at?: string | number;
    remarks?: string;
    admin_count?: number;
}
export interface PtCategoryItem {
    provider: string;
    provider_name: string;
    pt_percentage: number;
}
export interface PtTemplateAddResponse {
    template_id: string;
    name: string;
    description: string;
    pt_percentage_by_category: Record<string, PtCategoryItem[]>;
    created_at: number;
    created_by: string;
}
export interface PtTemplateEditResponse {
    id: string;
    name: string;
    description: string;
    pt_percentage_by_category: Record<string, PtCategoryItem[]>;
}
