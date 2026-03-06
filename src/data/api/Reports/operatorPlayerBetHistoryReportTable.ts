import {
    exportOperatorPlayerBetHistoryReportMockData,
    getOperatorPlayerBetHistoryReportMockData,
} from '@/data/mock/Reports/operatorPlayerBetHistoryReportMockData';
import { REPORTS_API_BASE_URL } from '@/lib/config';
import { getAccessToken } from '@/utils/authStorage';
import { formatDateString } from '@/utils/textFormattingUtil';

const USE_MOCK = false; // Set to false to use real API

export interface OperatorPlayerBetHistory {
    bet_id: string;
    bet_time: string; // Format: 'YYYY-MM-DD HH:MM:SS.sss'
    bet_status: 'SETTLED' | 'PENDING' | 'CANCELED' | 'REFUND' | 'COMPLETED' | 'VOID';
    player_name: string;
    game_name: string;
    game_id: string; // Game identifier (e.g., 'pp_sweetbonanza')
    provider_name: string;
    currency: string;
    bet_amount: number;
    result: string | null; // 'WIN', 'LOSE', 'TIE' (null for PENDING/CANCELED/VOID)
    win_amount: number; // Win amount (0 for pending/canceled)
}

export interface FetchOperatorPlayerBetHistoryParams {
    page: number;
    pageSize: number;
    startDate?: string;
    endDate?: string;
    playerName?: string;
    betId?: string;
}

export interface ExportOperatorPlayerBetHistoryParams
    extends Omit<FetchOperatorPlayerBetHistoryParams, 'page' | 'pageSize'> {
    format: 'csv' | 'excel';
}

export interface OperatorPlayerBetHistoryResponse {
    data: OperatorPlayerBetHistory[];
    pagination: {
        page: number;
        page_size: number;
        total_records: number;
        total_pages: number;
    };
}

export async function fetchOperatorPlayerBetHistory({
    page = 1,
    pageSize = 10,
    startDate,
    endDate,
    playerName,
    betId,
}: FetchOperatorPlayerBetHistoryParams): Promise<OperatorPlayerBetHistoryResponse> {
    if (USE_MOCK) {
        return getOperatorPlayerBetHistoryReportMockData({
            page,
            pageSize,
            startDate,
            endDate,
            playerName,
            betId,
        });
    }

    const query = new URLSearchParams();
    query.append('page', page.toString());
    query.append('page_size', pageSize.toString());
    if (startDate) query.append('start_date', formatDateString(startDate.toString()));
    if (endDate) query.append('end_date', formatDateString(endDate.toString()));
    if (playerName) query.append('player_name', playerName);
    if (betId) query.append('bet_id', betId);

    const headers: HeadersInit = {
        'Content-Type': 'application/json',
    };
    const token = getAccessToken();
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetch(`${REPORTS_API_BASE_URL}/reports/bet-history?${query.toString()}`, {
        headers,
    });

    if (!res.ok) {
        const err = await res.json();
        throw new Error(
            err?.message.message ||
                err?.message.error ||
                'Failed to fetch operator player bet history',
        );
    }

    return res.json();
}

export async function exportOperatorPlayerBetHistory({
    format,
    startDate,
    endDate,
    playerName,
    betId,
}: ExportOperatorPlayerBetHistoryParams): Promise<void> {
    if (USE_MOCK) {
        return exportOperatorPlayerBetHistoryReportMockData({
            format,
            startDate,
            endDate,
            playerName,
            betId,
        });
    }

    const query = new URLSearchParams();
    query.append('format', format);
    if (startDate) query.append('start_date', formatDateString(startDate.toString()));
    if (endDate) query.append('end_date', formatDateString(endDate.toString()));
    if (playerName) query.append('player_name', playerName);
    if (betId) query.append('bet_id', betId);
    const mimeType =
        format === 'csv'
            ? 'text/csv'
            : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
    const headers: HeadersInit = {
        'Content-Type': mimeType,
    };
    const token = getAccessToken();
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetch(`${REPORTS_API_BASE_URL}/exports/bet-history?${query.toString()}`, {
        headers,
    });

    if (!res.ok) {
        const err = await res.json();
        throw new Error(
            err?.message.message ||
                err?.message.error ||
                'Failed to export operator player bet history',
        );
    }

    const filename = `operator_player_bet_history.${format === 'csv' ? 'csv' : 'xlsx'}`;
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
}
