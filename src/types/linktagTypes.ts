export interface LinkTagRow {
    linkTagId: string;
    rel: string;
    type: string;
    href: string;
}

export interface RawLinkTagItem {
    linkTagId: string;
    tenant_id: string;
    rel: string;
    type: string;
    href: string;
}

export interface RawLinkTagApiResponse {
    result: {
        records: RawLinkTagItem[];
        total_counts: number;
    };
    message: string;
}

export interface LinkTagTableResponse {
    list: LinkTagRow[];
    total_count: number;
}

export interface GetLinkTagParams {
    page: number;
    limit: number;
}

export interface CreateLinkTagBody {
    rel: string;
    type: string;
    href: string;
    tenant_id: string;
}

export interface UpdateLinkTagBody {
    rel: string;
    type: string;
    href: string;
    tenant_id: string;
}

export interface RelOption {
    ref_dec: string;
    ref_value: string;
    subref_dec: string;
}

export interface RelTypeOption {
    subref_value: string;
}
