import { getMockCashRebateBackTransactions } from '@/data/mock/Reports/cashRebateBackTransactionReviewMockData';
import { REPORTS_API_BASE_URL } from '@/lib/config';
import { getAccessToken } from '@/utils/authStorage';

export interface CashRebateBackTransactionReview {
    date_time: string;
    transaction_id: string;
    username: string;
    bonus_type: string;
    currency: string;
    amount: number;
    status: string;
    approved_rejected_by?: string;
    approved_rejected_at?: string;
    forfeit_date_time?: string;
}

export interface FetchCashRebateBackTransactionsParams {
    page: number;
    pageSize: number;
    startDate?: string;
    endDate?: string;
    username?: string;
}

export interface ExportCashRebateBackTransactionReviewParams {
    startDate?: string;
    endDate?: string;
    username?: string;
    format: 'csv' | 'excel';
}

export interface CashRebateBackTransactionReviewResponse {
    data: CashRebateBackTransactionReview[];
    pagination: {
        page: number;
        page_size: number;
        total_records: number;
        total_pages: number;
    };
}

const USE_MOCKS = false; // Set to false to use real API

export async function fetchCashRebateBackTransactions({
    page = 1,
    pageSize = 10,
    startDate,
    endDate,
    username,
}: FetchCashRebateBackTransactionsParams): Promise<CashRebateBackTransactionReviewResponse> {
    if (USE_MOCKS) {
        return getMockCashRebateBackTransactions({
            page,
            pageSize,
            startDate,
            endDate,
            username,
        });
    }

    const params = new URLSearchParams({
        page: page.toString(),
        page_size: pageSize.toString(),
    });
    if (startDate) params.append('start_date', startDate);
    if (endDate) params.append('end_date', endDate);
    if (username) params.append('username', username);

    const headers: HeadersInit = {
        'Content-Type': 'application/json',
    };
    const token = getAccessToken();
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetch(
        `${REPORTS_API_BASE_URL}/reports/cash-rebate-back?${params.toString()}`,
        { headers },
    );

    if (!res.ok) {
        const error = await res.json();
        const friendlyMessage =
            error?.message.message ||
            error?.message.error ||
            'Failed to fetch cash rebate/back transactions';
        throw new Error(friendlyMessage);
    }

    return res.json();
}

export async function exportCashRebateBackTransactionReview({
    startDate,
    endDate,
    username,
    format,
}: ExportCashRebateBackTransactionReviewParams): Promise<void> {
    const params = new URLSearchParams();
    params.append('format', format);
    if (startDate) params.append('start_date', startDate);
    if (endDate) params.append('end_date', endDate);
    if (username) params.append('username', username);

    const headers: HeadersInit = {
        'Content-Type': 'application/json',
    };
    const token = getAccessToken();
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetch(
        `${REPORTS_API_BASE_URL}/exports/cash-rebate-cashback?${params.toString()}`,
        {
            headers,
        },
    );

    if (!res.ok) {
        const error = await res.json();
        const friendlyMessage =
            error?.message.message ||
            error?.message.error ||
            'Failed to export cash rebate/back transaction review';
        throw new Error(friendlyMessage);
    }

    const filename = `cash_rebate_back_transaction_review.${format === 'csv' ? 'csv' : 'xlsx'}`;
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
}
