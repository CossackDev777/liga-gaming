import { getMockDailyNGRReports } from '@/data/mock/Reports/dailyNGRReportMockData';
import { REPORTS_API_BASE_URL } from '@/lib/config';
import { getAccessToken } from '@/utils/authStorage';
import { formatDateString } from '@/utils/textFormattingUtil';

const USE_MOCK = false; // Set to false to use real API

export interface DailyNGRReport {
    report_date: string;
    currency: string;
    total_bet_amount: number;
    total_win_amount: number;
    ggr: number;
    bonus_costs: number;
    affiliate_commissions: number;
    other_costs: number;
    ngr: number;
}

export interface FetchDailyNGRReportsParams {
    page: number;
    pageSize: number;
    startDate?: string;
    endDate?: string;
    currencies?: string[];
}

export interface ExportDailyNGRReportParams {
    startDate?: string;
    endDate?: string;
    currencies?: string[];
    format: 'csv' | 'excel';
}

export interface DailyNGRReportsResponse {
    data: DailyNGRReport[];
    pagination: {
        page: number;
        page_size: number;
        total_records: number;
        total_pages: number;
    };
}

export async function fetchDailyNGRReports({
    page = 1,
    pageSize = 10,
    startDate,
    endDate,
    currencies,
}: FetchDailyNGRReportsParams): Promise<DailyNGRReportsResponse> {
    if (USE_MOCK) {
        return getMockDailyNGRReports({ page, pageSize, startDate, endDate, currencies });
    }

    const params = new URLSearchParams({
        page: page.toString(),
        page_size: pageSize.toString(),
    });
    if (startDate) params.append('start_date', formatDateString(startDate));
    if (endDate) params.append('end_date', formatDateString(endDate));
    if (currencies && currencies.length > 0) {
        currencies.forEach((currency) => params.append('currencies', currency));
    }

    const headers: HeadersInit = {
        'Content-Type': 'application/json',
    };
    const token = getAccessToken();
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetch(`${REPORTS_API_BASE_URL}/reports/ngr?${params.toString()}`, {
        headers,
    });

    if (!res.ok) {
        const err = await res.json();
        throw new Error(
            err?.message.message || err?.message.error || 'Failed to fetch daily NGR reports',
        );
    }

    return res.json();
}

export async function exportDailyNGRReport({
    startDate,
    endDate,
    currencies,
    format,
}: ExportDailyNGRReportParams): Promise<void> {
    const params = new URLSearchParams({
        format,
    });
    if (startDate) params.append('start_date', formatDateString(startDate));
    if (endDate) params.append('end_date', formatDateString(endDate));
    if (currencies && currencies.length > 0) {
        currencies.forEach((currency) => params.append('currencies', currency));
    }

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

    const res = await fetch(`${REPORTS_API_BASE_URL}/exports/ngr?${params.toString()}`, {
        headers,
    });

    if (!res.ok) {
        const err = await res.json();
        throw new Error(
            err.message?.message || err.message?.error || 'Failed to export daily NGR report',
        );
    }

    const blob = await res.blob();
    const filename = `daily-ngr-report.${format === 'csv' ? 'csv' : 'xlsx'}`;

    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
}
