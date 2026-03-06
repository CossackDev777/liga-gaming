import { GetAffiliateReportParams, GetAffiliateReportResponse } from '@/types/affiliateReportType';

export async function getAffiliateReport({
    page = 1,
    limit = 10,
    affiliate_id,
    tenant_id,
}: GetAffiliateReportParams): Promise<GetAffiliateReportResponse> {
    const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
    });
    const res = await fetch(
        `/api/affiliates/report/${affiliate_id}/${tenant_id}?${params.toString()}`,
    );
    if (!res.ok) {
        const error = await res.json();

        const userFriendlyErrors: Record<string, string> = {
            INVALID_PARAMETER: 'One or more query parameters are invalid.',
            INVALID_DATE_RANGE: 'The start date cannot be later than the end date.',
            INVALID_PAGE_SIZE: 'Page size cannot exceed 100.',
            UNAUTHORIZED: 'Your session has expired or you are not authorized.',
            PERMISSION_DENIED: 'You do not have permission to view affiliateReports.',
            TENANT_ACCESS_DENIED: "You cannot access this tenant's data.",
            INTERNAL_ERROR: 'An unexpected server error occurred. Please try again later.',
            SERVICE_UNAVAILABLE:
                'The analytics service is currently unavailable. Please try again later.',
        };

        throw new Error(
            userFriendlyErrors[error.code] || error.message || 'Failed to fetch affiliateReports',
        );
    }
    return res.json();
}
