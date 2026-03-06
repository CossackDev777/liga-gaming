export type Month =
    | 'Jan'
    | 'Feb'
    | 'Mar'
    | 'Apr'
    | 'May'
    | 'Jun'
    | 'Jul'
    | 'Aug'
    | 'Sep'
    | 'Oct'
    | 'Nov'
    | 'Dec';
export interface AffiliateReportType {
    year: number;
    month: Month;
    currency: 'USD' | 'THB';
    revenue_amount: string;
}
export interface GetAffiliateReportResponse {
    results: AffiliateReportType[];
    page: number;
    page_size: number;
    total_count: number;
    total_pages: number;
}
export interface GetAffiliateReportParams {
    page: number;
    limit: number;
    affiliate_id: string;
    tenant_id: string;
}
