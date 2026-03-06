import { getMockAffiliateCommissionPerformanceReport } from '@/data/mock/Reports/AffiliateCommissionPerformanceReportMockData';
import { REPORTS_API_BASE_URL } from '@/lib/config';
import { getAccessToken } from '@/utils/authStorage';

export interface AffiliateCommissionPerformanceReport {
    month_year: string;
    affiliate_id: string;
    affiliate_username: string;
    level: number;
    path: string[];
    currency: string;
    affiliate_program: string;
    affiliate_model: string;
    commission_rate: number;
    commission_earned: number;
    no_of_new_players: number;
    no_of_active_players: number;
    no_of_depositing_players: number;
    total_bet_amount: number;
    total_ggr: number;
}

export interface FetchAffiliateCommissionPerformanceReportParams {
    page?: number;
    pageSize?: number;
    month?: string;
    year?: string;
    affiliateId?: string;
    affiliateUsername?: string;
}

export interface ExportAffiliateCommissionPerformanceReportParams {
    month?: string;
    year?: string;
    affiliateId?: string;
    affiliateUsername?: string;
    format: 'csv' | 'excel';
}

export interface AffiliateCommissionPerformanceReportResponse {
    data: AffiliateCommissionPerformanceReport[];
    pagination: {
        page: number;
        page_size: number;
        total_records: number;
        total_pages: number;
    };
}

const USE_MOCK = false; // Set to false to use real API

export async function fetchAffiliateCommissionPerformanceReport({
    page = 1,
    pageSize = 10,
    month,
    year,
    affiliateId,
    affiliateUsername,
}: FetchAffiliateCommissionPerformanceReportParams): Promise<AffiliateCommissionPerformanceReportResponse> {
    if (USE_MOCK) {
        return getMockAffiliateCommissionPerformanceReport({
            page,
            pageSize,
            month,
            year,
            affiliateId,
            affiliateUsername,
        });
    }

    const params = new URLSearchParams();
    params.append('page', page.toString());
    params.append('page_size', pageSize.toString());
    if (month) params.append('month', month.toString());
    if (year) params.append('year', year.toString());
    if (affiliateId) params.append('affiliate_id', affiliateId);
    if (affiliateUsername) params.append('affiliate_username', affiliateUsername);

    const headers: HeadersInit = {
        'Content-Type': 'application/json',
    };
    const token = getAccessToken();
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetch(
        `${REPORTS_API_BASE_URL}/reports/affiliate-commission?${params.toString()}`,
        {
            headers,
        },
    );

    if (!res.ok) {
        const err = await res.json();
        throw new Error(
            err.message.message ||
                err.message.error ||
                'Failed to fetch affiliate commission performance report',
        );
    }

    return res.json();
}

export async function exportAffiliateCommissionPerformanceReport({
    month,
    year,
    affiliateId,
    affiliateUsername,
    format,
}: ExportAffiliateCommissionPerformanceReportParams): Promise<void> {
    const params = new URLSearchParams({ format });
    if (month) params.append('month', month.toString());
    if (year) params.append('year', year.toString());
    if (affiliateId) params.append('affiliate_id', affiliateId);
    if (affiliateUsername) params.append('affiliate_username', affiliateUsername);

    const mimeType =
        format === 'csv'
            ? 'text/csv'
            : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
    const headers: HeadersInit = {
        Accept: mimeType,
    };
    const token = getAccessToken();
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetch(
        `${REPORTS_API_BASE_URL}/exports/affiliate-commission?${params.toString()}`,
        {
            headers,
        },
    );

    if (!res.ok) {
        const err = await res.json();
        throw new Error(
            err.message?.message ||
                err.message?.error ||
                'Failed to export affiliate commission performance report',
        );
    }

    const blob = await res.blob();
    const filename = `affiliate-commission-performance-report.${format === 'csv' ? 'csv' : 'xlsx'}`;

    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
}
