import { getMockDailyNGRBreakdown } from '@/data/mock/Reports/dailyNGRBreakdownMockData';
import { REPORTS_API_BASE_URL } from '@/lib/config';
import { getAccessToken } from '@/utils/authStorage';
import { formatDateString } from '@/utils/textFormattingUtil';

const USE_MOCK = false; // Set to false to use real API

export interface CurrencyBreakdownRow {
    report_date: string;
    ggr: number;
    bonus_costs: number;
    affiliate_commissions: number;
    other_costs: number;
    ngr: number;
}

export interface CurrencyBreakdown {
    content: CurrencyBreakdownRow[];
    sub_total_ggr: number;
    sub_total_bonus_costs: number;
    sub_total_affiliate_commissions: number;
    sub_total_other_costs: number;
    sub_total_ngr: number;
}

export interface GrandTotalRow {
    currency: string;
    ggr: number;
    bonus_costs: number;
    affiliate_commissions: number;
    other_costs: number;
    ngr: number;
}

export interface GrandTotal {
    data: GrandTotalRow[];
    total_ggr: number;
    total_bonus_costs: number;
    total_affiliate_commissions: number;
    total_other_costs: number;
    total_ngr: number;
}

export interface DailyNGRBreakdownResponse {
    currency: Record<string, CurrencyBreakdown>;
    grand_total: GrandTotal;
}

export interface FetchDailyNGRBreakdownParams {
    startDate?: string;
    endDate?: string;
}

export async function fetchDailyNGRBreakdown({
    startDate,
    endDate,
}: FetchDailyNGRBreakdownParams = {}): Promise<DailyNGRBreakdownResponse> {
    if (USE_MOCK) {
        return getMockDailyNGRBreakdown({ startDate, endDate });
    }

    const params = new URLSearchParams();
    if (startDate) params.append('start_date', formatDateString(startDate));
    if (endDate) params.append('end_date', formatDateString(endDate));

    const headers: HeadersInit = {
        'Content-Type': 'application/json',
    };
    const token = getAccessToken();
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetch(`${REPORTS_API_BASE_URL}/reports/ngr-breakdown?${params.toString()}`, {
        headers,
    });

    if (!res.ok) {
        const err = await res.json();
        throw new Error(
            err?.message?.message || err?.message?.error || 'Failed to fetch daily NGR breakdown',
        );
    }

    return res.json();
}
