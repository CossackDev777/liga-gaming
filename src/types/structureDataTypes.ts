export interface RawStructureDataItem {
    dataId: string;
    type: string;
    name: string;
    tenantId: string;
    url: string;
    context: string;
    created_at?: number;
    updated_at?: number | null;
    deletedAt?: number | null;
}

export interface StructureDataRow {
    structureDataId: string;
    context: string;
    type: string;
    name: string;
    url: string;
}

export interface CreateStructureDataBody {
    type: string;
    name: string;
    tenantId: string;
    url: string;
    context: string;
}

export interface UpdateStructureDataBody {
    type?: string;
    name?: string;
    url?: string;
    context?: string;
}

export interface RawStructureDataListResult {
    records: RawStructureDataItem[];
    counts: number;
}

export interface RawStructureDataApiResponse {
    result: RawStructureDataListResult;
    message: string;
}

export interface StructureDataTableResponse {
    list: StructureDataRow[];
    total_count: number;
}

export interface GetStructureDataParams {
    limit: number;
    page: number;
}

export interface StructureDataModalData {
    context: string;
    type: string;
    name: string;
    url: string;
}
