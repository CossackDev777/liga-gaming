import {
    getMockMultiLevelAffiliateStructureMonthlyReport,
    getMockMultiLevelAffiliateStructureMonthlyReportForExport,
} from '@/data/mock/Reports/multiLevelAffiliateStructureMonthlyReportMockData';
import { REPORTS_API_BASE_URL } from '@/lib/config';
import { getAccessToken } from '@/utils/authStorage';

const USE_MOCK = false; // Set to false to use real API

export interface multiLevelAffiliateStructureMonthlyReport {
    month_year: string;
    affiliate_id: string;
    affiliate_name: string;
    level: number;
    path: string[];
    parent_affiliate_name: string;
    no_of_direct_players: number;
    no_of_sub_affiliates: number;
    total_network_players: number;
    commission_from_players: number;
    commission_from_sub_affiliates: number;
    total_commission: number;
}

export interface FetchmultiLevelAffiliateStructureMonthlyReportParams {
    page: number;
    pageSize: number;
    month?: string;
    year?: string;
    affiliateName?: string;
}

export interface ExportmultiLevelAffiliateStructureMonthlyReportParams
    extends Omit<FetchmultiLevelAffiliateStructureMonthlyReportParams, 'page' | 'pageSize'> {
    format: 'csv' | 'excel';
}

export interface multiLevelAffiliateStructureMonthlyReportResponse {
    data: multiLevelAffiliateStructureMonthlyReport[];
    pagination: {
        page: number;
        page_size: number;
        total_records: number;
        total_pages: number;
    };
}

export async function fetchMultiLevelAffiliateStructureMonthlyReport({
    month,
    year,
    affiliateName,
    page,
    pageSize,
}: FetchmultiLevelAffiliateStructureMonthlyReportParams): Promise<multiLevelAffiliateStructureMonthlyReportResponse> {
    if (USE_MOCK) {
        return getMockMultiLevelAffiliateStructureMonthlyReport({
            month,
            year,
            affiliateName,
            page,
            pageSize,
        });
    }

    const params = new URLSearchParams({
        page: page.toString(),
        page_size: pageSize.toString(),
    });
    if (month) params.append('month', month);
    if (year) params.append('year', year);
    if (affiliateName) params.append('affiliate_name', affiliateName);

    const headers: HeadersInit = {
        'Content-Type': 'application/json',
    };
    const token = getAccessToken();
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetch(
        `${REPORTS_API_BASE_URL}/reports/multi-affiliate?${params.toString()}`,
        { headers },
    );

    if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        const friendlyMessage =
            err?.message?.message ||
            err?.message?.error ||
            'Failed to fetch multi-level affiliate structure monthly report';
        throw new Error(friendlyMessage);
    }

    return res.json();
}

export async function exportMultiLevelAffiliateStructureMonthlyReport({
    month,
    year,
    affiliateName,
    format,
}: ExportmultiLevelAffiliateStructureMonthlyReportParams): Promise<void> {
    if (USE_MOCK) {
        const csvData = getMockMultiLevelAffiliateStructureMonthlyReportForExport({
            month,
            year,
            affiliateName,
        });

        const headers = [
            'month_year',
            'affiliate_id',
            'affiliate_name',
            'level',
            'path',
            'parent_affiliate_name',
            'no_of_direct_players',
            'no_of_sub_affiliates',
            'total_network_players',
            'commission_from_players',
            'commission_from_sub_affiliates',
            'total_commission',
        ];

        const csvContent = [
            headers.join(','),
            ...csvData.map((row) =>
                headers
                    .map((header) => {
                        const value = row[header as keyof typeof row];
                        if (Array.isArray(value)) {
                            return `"${value.join(' > ')}"`;
                        }
                        if (typeof value === 'string' && value.includes(',')) {
                            return `"${value}"`;
                        }
                        return value;
                    })
                    .join(','),
            ),
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `multi-level-affiliate-structure-monthly-report.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        return;
    }

    const params = new URLSearchParams({
        format,
    });
    if (month) params.append('month', month);
    if (year) params.append('year', year);
    if (affiliateName) params.append('affiliate_name', affiliateName);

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
        `${REPORTS_API_BASE_URL}/exports/multi-affiliate?${params.toString()}`,
        { headers },
    );

    if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        const friendlyMessage =
            err?.message?.message ||
            err?.message?.error ||
            'Failed to export multi-level affiliate structure monthly report';
        throw new Error(friendlyMessage);
    }

    const blob = await res.blob();
    const filename = `multi-level-affiliate-structure-monthly-report.${
        format === 'csv' ? 'csv' : 'xlsx'
    }`;
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.parentNode?.removeChild(link);
    window.URL.revokeObjectURL(url);
}
