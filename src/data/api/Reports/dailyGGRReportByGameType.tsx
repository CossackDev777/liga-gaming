import { getMockDailyGGRReportByGameType } from '@/data/mock/Reports/dailyGGRReportMockData';
import { REPORTS_API_BASE_URL } from '@/lib/config';
import { getAccessToken } from '@/utils/authStorage';
import { formatDateString } from '@/utils/textFormattingUtil';

const USE_MOCK = false; // Set to false to use real API

export interface DailyGGRReportByGameType {
    report_date: string;
    game_category: string;
    currency: string;
    total_bet_amount: number;
    ggr: number;
}

export interface FetchDailyGGRReportByGameTypeParams {
    page: number;
    pageSize: number;
    startDate?: string;
    endDate?: string;
    gameCategories?: string[];
}

export interface ExportDailyGGRReportByGameTypeParams {
    startDate?: string;
    endDate?: string;
    gameCategories?: string[];
    format: 'csv' | 'excel';
}

export interface DailyGGRReportByGameTypeResponse {
    data: DailyGGRReportByGameType[];
    pagination: {
        page: number;
        page_size: number;
        total_records: number;
        total_pages: number;
    };
}

export async function fetchDailyGGRReportByGameType({
    page,
    pageSize,
    startDate,
    endDate,
    gameCategories,
}: FetchDailyGGRReportByGameTypeParams): Promise<DailyGGRReportByGameTypeResponse> {
    if (USE_MOCK) {
        return getMockDailyGGRReportByGameType({
            page,
            pageSize,
            startDate,
            endDate,
            gameCategories,
        });
    }

    const params = new URLSearchParams({
        page: page.toString(),
        page_size: pageSize.toString(),
    });
    if (startDate) params.append('start_date', formatDateString(startDate));
    if (endDate) params.append('end_date', formatDateString(endDate));
    if (gameCategories && gameCategories.length > 0) {
        gameCategories.forEach((category) => params.append('game_categories', category));
    }

    const headers: HeadersInit = {
        'Content-Type': 'application/json',
    };
    const token = getAccessToken();
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }
    const res = await fetch(`${REPORTS_API_BASE_URL}/reports/ggr?${params.toString()}`, {
        headers,
    });

    if (!res.ok) {
        const err = await res.json();
        const friendlyMessage =
            err.message?.message ||
            err.message?.error ||
            'Failed to fetch daily GGR report by game type';
        throw new Error(friendlyMessage);
    }

    return res.json();
}

export async function exportDailyGGRReportByGameType({
    startDate,
    endDate,
    gameCategories,
    format,
}: ExportDailyGGRReportByGameTypeParams): Promise<void> {
    const params = new URLSearchParams({
        format,
    });
    if (startDate) params.append('start_date', formatDateString(startDate));
    if (endDate) params.append('end_date', formatDateString(endDate));
    if (gameCategories && gameCategories.length > 0) {
        gameCategories.forEach((category) => params.append('game_categories', category));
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

    const res = await fetch(`${REPORTS_API_BASE_URL}/exports/ggr?${params.toString()}`, {
        headers,
    });

    if (!res.ok) {
        const err = await res.json();
        throw new Error(
            err.message?.message || err.message?.error || 'Failed to export daily GGR report',
        );
    }

    const blob = await res.blob();
    const filename = `daily-ggr-report-by-game-type.${format === 'csv' ? 'csv' : 'xlsx'}`;

    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
}
