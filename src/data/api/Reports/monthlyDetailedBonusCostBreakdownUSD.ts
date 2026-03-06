import {
    exportMockMonthlyDetailedBonusCostBreakdownUSD,
    getMockMonthlyDetailedBonusCostBreakdownUSD,
} from '@/data/mock/Reports/monthlyDetailedBonusCostBreakdownUSDMockData';
import { REPORTS_API_BASE_URL } from '@/lib/config';
import { getAccessToken } from '@/utils/authStorage';

const USE_MOCK = false; // Set to false to use real API

export interface MonthlyDetailedBonusCostBreakdownUSD {
    bonus_type: string;
    amount_usd: number;
    percentage_of_total: number;
}

export interface FetchMonthlyDetailedBonusCostBreakdownUSDParams {
    month?: string;
    year?: string;
}

export interface ExportMonthlyDetailedBonusCostBreakdownUSDParams
    extends FetchMonthlyDetailedBonusCostBreakdownUSDParams {
    format: 'csv' | 'excel';
}

export type MonthlyDetailedBonusCostBreakdownUSDFilters = Omit<
    FetchMonthlyDetailedBonusCostBreakdownUSDParams,
    'page' | 'page_size'
>;

export interface MonthlyDetailedBonusCostBreakdownUSDResponse {
    data: MonthlyDetailedBonusCostBreakdownUSD[];
    total_bonus_costs: number;
    total_bonus_percentage: number;
}

export async function fetchMonthlyDetailedBonusCostBreakdownUSD({
    month,
    year,
}: FetchMonthlyDetailedBonusCostBreakdownUSDParams): Promise<MonthlyDetailedBonusCostBreakdownUSDResponse> {
    if (USE_MOCK) {
        return getMockMonthlyDetailedBonusCostBreakdownUSD({
            month,
            year,
        });
    }

    const params = new URLSearchParams();
    if (month) params.append('month', month);
    if (year) params.append('year', year);

    const headers: HeadersInit = {
        'Content-Type': 'application/json',
    };
    const token = getAccessToken();
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetch(
        `${REPORTS_API_BASE_URL}/reports/bonus-breakdown?${params.toString()}`,
        { headers },
    );

    if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message.message || err.message.error || 'Failed to fetch report data');
    }

    return res.json();
}

export async function exportMonthlyDetailedBonusCostBreakdownUSD({
    format,
    month,
    year,
}: ExportMonthlyDetailedBonusCostBreakdownUSDParams): Promise<void> {
    if (USE_MOCK) {
        return exportMockMonthlyDetailedBonusCostBreakdownUSD({
            month,
            year,
        });
    }

    const params = new URLSearchParams();
    params.append('format', format);
    if (month) params.append('month', month);
    if (year) params.append('year', year);

    const headers: HeadersInit = {
        'Content-Type': 'application/json',
    };
    const token = getAccessToken();
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetch(
        `${REPORTS_API_BASE_URL}/exports/bonus-cost-breakdown?${params.toString()}`,
        { headers },
    );

    if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message.message || err.message.error || 'Failed to export report data');
    }

    const filename = `monthly-detailed-bonus-cost-breakdown-usd.${format === 'csv' ? 'csv' : 'xlsx'}`;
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
