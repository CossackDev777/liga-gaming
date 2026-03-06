export type DomainType = 'primary' | 'affiliate';

export type DomainDataType = {
    domain_id?: string;
    domain?: string;
    type?: DomainType;
    cloudflare_account_id?: string;
    default_affiliate_code?: string;
    redirect_url?: string;
    allowed_countries?: string[];
    cloudflare_account?: Record<string, string>;
};
export interface DomainTabledata {
    domain_id: string;
    domain: string;
    type: string;
    code: string;
    redirect: string;
    countries: Array<string>;
    ns1: string;
    ns2: string;
    status: string;
}
export interface DomainManagementTableDataInterface {
    domains: DomainTabledata[];
}
export interface DomainManagementTableDataType {
    domain_id: string;
    domain: string;
    default_affiliate_code: string;
    type: string;
    status: string;
    allowed_countries: string[];
    redirect_url: string;
    cloudflare_ns: string[];
    added_at: number;
}
export interface DomainPostResponse {
    domain_id: string;
    domain: string;
    status: string;
    message: string;
    dns_status: {
        records_created: boolean;
        nameservers: string[];
    };
    cloudflare_sync_status: {
        country_rules_applied: boolean;
        last_synced: number;
    };
}
export interface DomainPostNoCloudflareResponse {
    code: string;
    message: string;
    details: {
        action_required: string;
    };
}
export interface DomainPutResponse {
    domain: string;
    status: string;
    message: string;
    updated_at: number;
}
export interface DomainItem {
    domain_id: string;
    domain: string;
    type: string;
    status: string;
    default_affiliate_code?: string;
    allowed_countries: string[];
    redirect_url: string | null;
    cloudflare_ns?: string[];
    added_at?: number;
}
