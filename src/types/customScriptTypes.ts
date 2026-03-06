export interface GetCustomScriptParams {
    page: number;
    limit: number;
    tenantId: string;
}

export interface CustomScriptRow {
    domainName: string;
    gARoot: string;
    gATenant: string;
    fbPixelRoot: string;
    fbPixelTenant: string;
    tiktokPixelRoot: string;
    tiktokPixelTenant: string;
    seoClarityRoot: string;
    seoClarityTenant: string;
}

export interface CustomScriptData {
    customScriptId: string;
    tenant_id: string;
    domainName: string;
    gARoot: string;
    gATenant: string;
    fbPixelRoot: string;
    fbPixelTenant: string;
    tiktokPixelRoot: string;
    tiktokPixelTenant: string;
    seoClarityRoot: string;
    seoClarityTenant: string;
}

export interface CustomScriptTableResponse {
    list: CustomScriptRow[];
    total_counts: number;
}
