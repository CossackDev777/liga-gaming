import { getMockDailyGameRTPProviderPerformanceData } from '@/data/mock/Reports/dailyGameRTPProviderPerformanceMockData';
import { REPORTS_API_BASE_URL } from '@/lib/config';
import { getAccessToken } from '@/utils/authStorage';
import { formatDateString } from '@/utils/textFormattingUtil';

const USE_MOCK = false; // Set to false to use real API

export interface DailyGameRTPProviderPerformance {
    report_date: string;
    game_name: string;
    provider_name: string;
    game_category: string;
    currency: string;
    total_bet_count: number;
    total_bet_amount: number;
    total_pending_bet_amount: number;
    total_win_amount: number;
    actual_rtp: number;
    total_ggr: number;
}

export interface FetchDailyGameRTPProviderPerformanceParams {
    page: number;
    pageSize: number;
    startDate?: string;
    endDate?: string;
    search?: string;
    gameCategories?: string[];
}

export interface ExportDailyGameRTPProviderPerformanceParams {
    startDate?: string;
    endDate?: string;
    search?: string;
    gameCategories?: string[];
    format: 'csv' | 'excel';
}

export interface DailyGameRTPProviderPerformanceResponse {
    data: DailyGameRTPProviderPerformance[];
    pagination: {
        page: number;
        page_size: number;
        total_records: number;
        total_pages: number;
    };
}

export async function fetchDailyGameRTPProviderPerformance({
    page = 1,
    pageSize = 10,
    startDate,
    endDate,
    search,
    gameCategories,
}: FetchDailyGameRTPProviderPerformanceParams): Promise<DailyGameRTPProviderPerformanceResponse> {
    if (USE_MOCK) {
        return getMockDailyGameRTPProviderPerformanceData({
            page,
            pageSize,
            startDate,
            endDate,
            search,
            gameCategories,
        });
    }

    const params = new URLSearchParams({
        page: page.toString(),
        page_size: pageSize.toString(),
    });
    if (startDate) params.append('start_date', formatDateString(startDate));
    if (endDate) params.append('end_date', formatDateString(endDate));
    if (search) params.append('search', search);
    if (gameCategories && gameCategories.length > 0) {
        gameCategories.forEach((category) => {
            params.append('game_categories', category);
        });
    }

    const headers: HeadersInit = {
        'Content-Type': 'application/json',
    };
    const token = getAccessToken();
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }
    const url = `${REPORTS_API_BASE_URL}/reports/game-rtp?${params.toString()}`;

    const res = await fetch(url, {
        headers,
    });

    if (!res.ok) {
        const err = await res.json();
        throw new Error(
            err.message.message || err.message.error || 'Failed to fetch daily game RTP reports',
        );
    }

    return res.json();
}

export async function exportDailyGameRTPProviderPerformance({
    startDate,
    endDate,
    search,
    gameCategories,
    format,
}: ExportDailyGameRTPProviderPerformanceParams): Promise<void> {
    const params = new URLSearchParams({
        format,
    });
    if (startDate) params.append('start_date', formatDateString(startDate));
    if (endDate) params.append('end_date', formatDateString(endDate));
    if (search) params.append('search', search);
    if (gameCategories && gameCategories.length > 0) {
        gameCategories.forEach((category) => {
            params.append('game_categories', category);
        });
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

    const res = await fetch(`${REPORTS_API_BASE_URL}/exports/game-rtp?${params.toString()}`, {
        headers,
    });

    if (!res.ok) {
        const err = await res.json();
        throw new Error(
            err.message.message || err.message.error || 'Failed to export daily game RTP reports',
        );
    }

    const blob = await res.blob();
    const filename = `daily-game-rtp-provider-performance.${format === 'csv' ? 'csv' : 'xlsx'}`;

    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
}
