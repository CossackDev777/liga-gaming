import Fetch from '@/lib/api';
import { ApiError } from '@/lib/api-utils';
import { ANNOUNCEMENT_API_BASE_URL } from '@/lib/config';

export type SeoConfigStatus = 'NOT_CONFIGURED' | 'ACTIVE' | 'INACTIVE';
export type SeoSortBy = 'domain_id' | 'status' | 'amp_enabled' | 'updated_at' | 'created_at';
export type SortOrder = 'asc' | 'desc';

export interface SeoConfigParams {
    status?: SeoConfigStatus;
    search?: string;
    amp_enabled?: boolean;
    sort_by?: SeoSortBy;
    order?: SortOrder;
    page?: number;
    page_size?: number;
}

export interface SeoConfigApiResponse {
    config_id: string;
    domain_id: string;
    domain_name: string | null;
    status: string;
    no_of_scripts: number;
    canonical_amp_url: string;
    amp_enabled: boolean;
    last_updated: string;
    updated_by?: string;
}

export interface SeoConfig {
    id: string;
    domainId: string;
    domainUrl: string;
    status: string;
    noOfScript: number;
    canonicalAmpUrl: string;
    ampEnabled: boolean;
    lastUpdated: string;
    updatedBy: string;
}

export interface SeoConfigResponse {
    data: SeoConfig[];
    total: number;
    page: number;
    page_size: number;
}

const adaptSeoConfigFromApi = (apiData: SeoConfigApiResponse): SeoConfig => {
    const timestamp = parseInt(apiData.last_updated, 10);
    const date = new Date(timestamp);
    const formattedDate = date.toISOString().split('T')[0];

    return {
        id: apiData.config_id,
        domainId: apiData.domain_id,
        domainUrl: apiData.domain_name || apiData.domain_id,
        status: apiData.status.toLowerCase(),
        noOfScript: apiData.no_of_scripts,
        canonicalAmpUrl: apiData.canonical_amp_url,
        ampEnabled: apiData.amp_enabled,
        lastUpdated: formattedDate,
        updatedBy: apiData.updated_by || 'Unknown',
    };
};

export interface HeaderScript {
    script_id: string;
    domain_id: string;
    script_name: string;
    type: string;
    include_paths: string[];
    exclude_paths: string[];
    priority: number;
    loading_strategy: string;
    is_enabled: boolean;
    created_by?: string;
    updated_by?: string;
    deleted_at?: number;
    deleted_by?: string;
    is_deleted?: boolean;
    version?: number;
    created_at?: number;
    updated_at?: number;
}

export interface UpsertHeaderScriptRequest {
    script_id: string;
    domain_id: string;
    script_name: string;
    type: string;
    include_paths: string[];
    exclude_paths: string[];
    priority: number;
    loading_strategy: string;
    is_enabled: boolean;
}

export const getSeoConfigs = async (params: SeoConfigParams): Promise<SeoConfigResponse> => {
    const queryParams = new URLSearchParams();

    if (params.status) queryParams.append('status', params.status);
    if (params.search) queryParams.append('search', params.search);
    if (params.amp_enabled !== undefined)
        queryParams.append('amp_enabled', String(params.amp_enabled));
    if (params.sort_by) queryParams.append('sort_by', params.sort_by);
    if (params.order) queryParams.append('order', params.order);
    if (params.page) queryParams.append('page', String(params.page));
    if (params.page_size) queryParams.append('page_size', String(params.page_size));

    const url = `${ANNOUNCEMENT_API_BASE_URL}/seo/configs${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;

    try {
        const apiResponse: SeoConfigResponse | SeoConfigApiResponse[] = await Fetch.get(url);
        if (Array.isArray(apiResponse)) {
            return {
                data: apiResponse.map(adaptSeoConfigFromApi),
                total: apiResponse.length,
                page: params.page || 1,
                page_size: params.page_size || 10,
            };
        }

        return {
            data: ((apiResponse.data || []) as unknown as SeoConfigApiResponse[]).map(
                (data: SeoConfigApiResponse) => adaptSeoConfigFromApi(data),
            ),
            total: apiResponse.total || 0,
            page: apiResponse.page || params.page || 1,
            page_size: apiResponse.page_size || params.page_size || 10,
        };
    } catch (error) {
        const userFriendlyErrors: Record<string, string> = {
            INVALID_REQUEST: 'Missing or invalid parameters.',
            PERMISSION_DENIED: 'You do not have permission to view SEO configurations.',
            NOT_FOUND: 'SEO configurations not found.',
        };
        if (error instanceof ApiError)
            throw new Error(
                userFriendlyErrors[error.code] ||
                    error.message ||
                    'Failed to fetch SEO configurations',
            );
        throw error;
    }
};

export const getHeaderScriptsByDomain = async (domainId: string): Promise<HeaderScript[]> => {
    const url = `${ANNOUNCEMENT_API_BASE_URL}/seo/header-scripts/domain/${domainId}`;

    try {
        return await Fetch.get(url);
    } catch (error) {
        const userFriendlyErrors: Record<string, string> = {
            INVALID_REQUEST: 'Missing or invalid domain ID.',
            PERMISSION_DENIED: 'You do not have permission to view header scripts.',
            NOT_FOUND: 'Header scripts not found for this domain.',
        };
        if (error instanceof ApiError)
            throw new Error(
                userFriendlyErrors[error.code] || error.message || 'Failed to fetch header scripts',
            );
        throw error;
    }
};

export const upsertHeaderScript = async (
    script: UpsertHeaderScriptRequest,
): Promise<HeaderScript> => {
    const url = `${ANNOUNCEMENT_API_BASE_URL}/seo/header-scripts/upsert`;

    try {
        return await Fetch.post(url, {
            body: script,
        });
    } catch (error) {
        const userFriendlyErrors: Record<string, string> = {
            INVALID_REQUEST: 'Missing or invalid script data.',
            PERMISSION_DENIED: 'You do not have permission to modify header scripts.',
            DUPLICATE_ENTRY: 'A script with this ID already exists for this domain.',
        };
        if (error instanceof ApiError)
            throw new Error(
                userFriendlyErrors[error.code] || error.message || 'Failed to save header script',
            );
        throw error;
    }
};

export const deleteHeaderScript = async (scriptId: string): Promise<void> => {
    const url = `${ANNOUNCEMENT_API_BASE_URL}/seo/header-scripts/${scriptId}`;

    try {
        return await Fetch.delete(url);
    } catch (error) {
        const userFriendlyErrors: Record<string, string> = {
            INVALID_REQUEST: 'Missing or invalid script ID.',
            PERMISSION_DENIED: 'You do not have permission to delete header scripts.',
            NOT_FOUND: 'Header script not found.',
        };
        if (error instanceof ApiError)
            throw new Error(
                userFriendlyErrors[error.code] || error.message || 'Failed to delete header script',
            );
    }
};

export interface SeoLanguageConfig {
    config_language_id?: string;
    config_id?: string;
    language_code: string;
    title_template: string;
    title_separator: string;
    description: string;
    keywords: string[];
    author: string;
    seoConfig?: string;
    created_by?: string;
    updated_by?: string;
    deleted_at?: number;
    deleted_by?: string;
    is_deleted?: boolean;
    version?: number;
    created_at?: number;
    updated_at?: number;
}

export interface SeoConfigDetail {
    config_id: string;
    domain_id: string;
    tenant_id: string;
    status: string;
    robot_file_url: string;
    amp_enabled: boolean;
    canonical_amp_base: string;
    languages: SeoLanguageConfig[];
    created_by?: string;
    updated_by?: string;
    deleted_at?: number;
    deleted_by?: string;
    is_deleted?: boolean;
    version?: number;
    created_at?: number;
    updated_at?: number;
}

export interface UpsertSeoConfigRequest {
    domain_id: string;
    tenant_id: string;
    status: string;
    robot_file_url: string;
    amp_enabled: boolean;
    canonical_amp_base: string;
    languages: {
        language_code: string;
        title_template: string;
        title_separator: string;
        description: string;
        keywords: string[];
        author: string;
    }[];
}

export const getSeoConfigByDomain = async (domainId: string): Promise<SeoConfigDetail> => {
    const url = `${ANNOUNCEMENT_API_BASE_URL}/seo/configs/domain/${domainId}`;

    try {
        return await Fetch.get(url);
    } catch (error) {
        const userFriendlyErrors: Record<string, string> = {
            INVALID_REQUEST: 'Missing or invalid domain ID.',
            PERMISSION_DENIED: 'You do not have permission to view SEO configuration.',
            NOT_FOUND: 'SEO configuration not found for this domain.',
        };
        if (error instanceof ApiError)
            throw new Error(
                userFriendlyErrors[error.code] ||
                    error.message ||
                    'Failed to fetch SEO configuration',
            );
        throw error;
    }
};

export const upsertSeoConfigWithLanguages = async (
    data: UpsertSeoConfigRequest,
): Promise<SeoConfigDetail> => {
    const url = `${ANNOUNCEMENT_API_BASE_URL}/seo/configs/upsert-with-languages`;

    try {
        return await Fetch.put(url, { body: data });
    } catch (error) {
        const userFriendlyErrors: Record<string, string> = {
            INVALID_REQUEST: 'Missing or invalid SEO configuration data.',
            PERMISSION_DENIED: 'You do not have permission to update SEO configuration.',
            DUPLICATE_ENTRY: 'SEO configuration already exists for this domain.',
        };
        if (error instanceof ApiError)
            throw new Error(
                userFriendlyErrors[error.code] ||
                    error.message ||
                    'Failed to save SEO configuration',
            );
        throw error;
    }
};
