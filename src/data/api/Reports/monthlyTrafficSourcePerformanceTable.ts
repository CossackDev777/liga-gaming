import { REPORTS_API_BASE_URL } from '@/lib/config';
import { getAccessToken } from '@/utils/authStorage';
import {
    getMockMonthlyTrafficSourcePerformance,
    exportMockMonthlyTrafficSourcePerformance,
} from '@/data/mock/Reports/monthlyTrafficSourcePerformanceMockData';

const USE_MOCK = false; // Set to false to use real API

export interface MonthlyTrafficSourcePerformance {
    month_year: string;
    source_type: string;
    affiliate_id: string;
    no_players: number;
    visitor: number;
    session: number;
    count_ftd: number;
    currency: string;
    total_deposits: number;
    total_ggr: number;
    avg_deposit: number;
}

export interface FetchMonthlyTrafficSourcePerformanceParams {
    page: number;
    pageSize: number;
    month?: string;
    year?: string;
    affiliateCode?: string;
}

export interface ExportMonthlyTrafficSourcePerformanceParams
    extends Omit<FetchMonthlyTrafficSourcePerformanceParams, 'page' | 'pageSize'> {
    format: 'csv' | 'excel';
}

export interface MonthlyTrafficSourcePerformanceResponse {
    data: MonthlyTrafficSourcePerformance[];
    pagination: {
        page: number;
        page_size: number;
        total_records: number;
        total_pages: number;
    };
}

export async function fetchMonthlyTrafficSourcePerformance({
    page = 1,
    pageSize = 10,
    month,
    year,
    affiliateCode,
}: FetchMonthlyTrafficSourcePerformanceParams): Promise<MonthlyTrafficSourcePerformanceResponse> {
    if (USE_MOCK) {
        return getMockMonthlyTrafficSourcePerformance({
            month,
            year,
            affiliateCode,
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
    if (affiliateCode) params.append('affiliate_code', affiliateCode);

    const headers: HeadersInit = {
        'Content-Type': 'application/json',
    };
    const token = getAccessToken();
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetch(`${REPORTS_API_BASE_URL}/reports/traffic-source?${params.toString()}`, {
        headers,
    });

    if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message.message || err.message.error || 'Failed to fetch data');
    }

    return res.json();
}

export async function exportMonthlyTrafficSourcePerformance({
    month,
    year,
    affiliateCode,
    format,
}: ExportMonthlyTrafficSourcePerformanceParams): Promise<void> {
    if (USE_MOCK) {
        const csvData = exportMockMonthlyTrafficSourcePerformance({
            month,
            year,
            affiliateCode,
        });

        const headers = [
            'month_year',
            'source_type',
            'affiliate_id',
            'no_players',
            'visitor',
            'session',
            'count_ftd',
            'currency',
            'total_deposits',
            'total_ggr',
            'avg_deposit',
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

    const params = new URLSearchParams({ format });
    if (month) params.append('month', month);
    if (year) params.append('year', year);
    if (affiliateCode) params.append('affiliate_code', affiliateCode);

    const headers: HeadersInit = {
        'Content-Type': 'application/json',
    };
    const token = getAccessToken();
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetch(
        `${REPORTS_API_BASE_URL}/exports/traffic-source/?${params.toString()}`,
        {
            headers,
        },
    );

    if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message.message || err.message.error || 'Failed to export data');
    }

    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `monthly_traffic_source_performance.${format === 'csv' ? 'csv' : 'xlsx'}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
}
