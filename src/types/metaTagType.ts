export interface MetatagRow {
    meta_tag_id: string;
    name: string;
    content: string;
}

export interface MetatagTableResponse {
    list: MetatagRow[];
    total_counts: number;
}

export interface GetMetatagParams {
    page: number;
    limit: number;
}

export interface RawMetatagItem {
    meta_tag_id: string;
    tenant_id: string;
    name: string;
    content: string;
}

// ✔ Correct structure based on real API response
export interface RawMetatagApiResponse {
    result: {
        records: RawMetatagItem[];
        total_counts: number;
    };
    message: string;
}

export interface UpdateMetatagBody {
    name: string;
    content: string;
    tenant_id: string;
}

export interface CreateMetatagBody {
    name: string;
    content: string;
    tenant_id: string;
}
