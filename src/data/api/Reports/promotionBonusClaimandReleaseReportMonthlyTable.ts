import {
    getMockPromotionBonusClaimandReleaseReportMonthly,
    getMockPromotionBonusClaimandReleaseReportMonthlyForExport,
} from '@/data/mock/Reports/promotionBonusClaimandReleaseReportMonthlyMockData';
import { REPORTS_API_BASE_URL } from '@/lib/config';
import { getAccessToken } from '@/utils/authStorage';

const USE_MOCK = false; // Set to false to use real API

export interface PromotionBonusClaimandReleaseReportMonthly {
    month_year: string;
    promotion_id: string;
    promotion_name: string;
    bonus_type: string;
    currency: string;
    total_claimed_user: number;
    unique_players: number;
    total_bonus_amount: number;
    turnover_required: number;
    turnover_completed: number;
    released_amount: number;
    forfeited_amount: number;
    active_bonuses: number;
}

export interface FetchPromotionBonusClaimandReleaseReportMonthlyParams {
    page: number;
    pageSize: number;
    month?: string;
    year?: string;
    promotionName?: string;
}

export interface ExportPromotionBonusClaimandReleaseReportMonthlyParams
    extends Omit<FetchPromotionBonusClaimandReleaseReportMonthlyParams, 'page' | 'pageSize'> {
    format: 'csv' | 'excel';
}

export interface PromotionBonusClaimandReleaseReportMonthlyResponse {
    data: PromotionBonusClaimandReleaseReportMonthly[];
    pagination: {
        page: number;
        page_size: number;
        total_records: number;
        total_pages: number;
    };
}

export async function fetchPromotionBonusClaimandReleaseReportMonthly({
    page = 1,
    pageSize = 10,
    month,
    year,
    promotionName,
}: FetchPromotionBonusClaimandReleaseReportMonthlyParams): Promise<PromotionBonusClaimandReleaseReportMonthlyResponse> {
    if (USE_MOCK) {
        return getMockPromotionBonusClaimandReleaseReportMonthly({
            month,
            year,
            promotionName,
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
    if (promotionName) params.append('promotion_name', promotionName);

    const headers: HeadersInit = {
        'Content-Type': 'application/json',
    };
    const token = getAccessToken();
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetch(
        `${REPORTS_API_BASE_URL}/reports/promo-claim-release?${params.toString()}`,
        { headers },
    );

    if (!res.ok) {
        const err = await res.json();
        const friendlyMessage =
            err?.message.message ||
            err?.error.message ||
            'Failed to fetch promotion bonus claim and release report';
        throw new Error(friendlyMessage);
    }

    return res.json();
}

export async function exportPromotionBonusClaimandReleaseReportMonthly({
    month,
    year,
    promotionName,
    format,
}: ExportPromotionBonusClaimandReleaseReportMonthlyParams): Promise<void> {
    if (USE_MOCK) {
        const data = getMockPromotionBonusClaimandReleaseReportMonthlyForExport({
            month,
            year,
            promotionName,
        });

        const headers = [
            'month_year',
            'promotion_id',
            'promotion_name',
            'bonus_type',
            'currency',
            'total_claimed_user',
            'unique_players',
            'total_bonus_amount',
            'turnover_required',
            'turnover_completed',
            'released_amount',
            'forfeited_amount',
            'active_bonuses',
        ];

        const csvContent = [
            headers.join(','),
            ...data.map((row) =>
                headers
                    .map((header) => {
                        const value = row[header as keyof typeof row];
                        if (typeof value === 'string' && value.includes(',')) {
                            return `"${value}"`;
                        }
                        return value;
                    })
                    .join(','),
            ),
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const filename = `promotion_bonus_claim_and_release_report_monthly.csv`;
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
        return;
    }

    const params = new URLSearchParams({
        format,
    });
    if (month) params.append('month', month);
    if (year) params.append('year', year);
    if (promotionName) params.append('promotion_name', promotionName);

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
        `${REPORTS_API_BASE_URL}/exports/promo-claim-release/?${params.toString()}`,
        { headers },
    );

    if (!res.ok) {
        const err = await res.json();
        const friendlyMessage =
            err?.message.message ||
            err?.error.message ||
            'Failed to export promotion bonus claim and release report';
        throw new Error(friendlyMessage);
    }

    const blob = await res.blob();
    const filename = `promotion_bonus_claim_and_release_report_monthly.${format === 'csv' ? 'csv' : 'xlsx'}`;
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.parentNode?.removeChild(link);
    window.URL.revokeObjectURL(url);
}
