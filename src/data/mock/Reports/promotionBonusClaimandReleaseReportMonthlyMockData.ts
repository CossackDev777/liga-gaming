import {
    FetchPromotionBonusClaimandReleaseReportMonthlyParams,
    PromotionBonusClaimandReleaseReportMonthly,
    PromotionBonusClaimandReleaseReportMonthlyResponse,
} from '@/data/api/Reports/promotionBonusClaimandReleaseReportMonthlyTable';

const mockPromotionBonusClaimRelease: PromotionBonusClaimandReleaseReportMonthly[] = [
    {
        month_year: 'November 2024',
        promotion_id: '100',
        promotion_name: 'Black Friday 1',
        bonus_type: 'Black Friday 1',
        currency: 'USD',
        total_claimed_user: 268,
        unique_players: 224,
        total_bonus_amount: 58779.62,
        turnover_required: 1559889.44,
        turnover_completed: 670245.43,
        released_amount: 17480.97,
        forfeited_amount: 41298.66,
        active_bonuses: 31,
    },
    {
        month_year: 'December 2024',
        promotion_id: '150',
        promotion_name: 'Holiday Sale 2',
        bonus_type: 'Holiday Sale 2',
        currency: 'USD',
        total_claimed_user: 300,
        unique_players: 250,
        total_bonus_amount: 70000.0,
        turnover_required: 1800000.0,
        turnover_completed: 800000.0,
        released_amount: 20000.0,
        forfeited_amount: 50000.0,
        active_bonuses: 35,
    },
    {
        month_year: 'January 2025',
        promotion_id: '80',
        promotion_name: 'New Year Promo 3',
        bonus_type: 'New Year Promo 3',
        currency: 'USD',
        total_claimed_user: 220,
        unique_players: 180,
        total_bonus_amount: 45000.0,
        turnover_required: 1200000.0,
        turnover_completed: 600000.0,
        released_amount: 15000.0,
        forfeited_amount: 30000.0,
        active_bonuses: 25,
    },
    {
        month_year: 'February 2025',
        promotion_id: '120',
        promotion_name: "Valentine's Day 4",
        bonus_type: "Valentine's Day 4",
        currency: 'USD',
        total_claimed_user: 250,
        unique_players: 200,
        total_bonus_amount: 55000.0,
        turnover_required: 1500000.0,
        turnover_completed: 670000.0,
        released_amount: 18000.0,
        forfeited_amount: 37000.0,
        active_bonuses: 30,
    },
    {
        month_year: 'March 2025',
        promotion_id: '140',
        promotion_name: 'Spring Sale 5',
        bonus_type: 'Spring Sale 5',
        currency: 'USD',
        total_claimed_user: 280,
        unique_players: 240,
        total_bonus_amount: 60000.0,
        turnover_required: 1600000.0,
        turnover_completed: 700000.0,
        released_amount: 22000.0,
        forfeited_amount: 40000.0,
        active_bonuses: 32,
    },
    {
        month_year: 'April 2025',
        promotion_id: '90',
        promotion_name: 'April Specials 6',
        bonus_type: 'April Specials 6',
        currency: 'USD',
        total_claimed_user: 230,
        unique_players: 190,
        total_bonus_amount: 50000.0,
        turnover_required: 1300000.0,
        turnover_completed: 600000.0,
        released_amount: 19000.0,
        forfeited_amount: 35000.0,
        active_bonuses: 28,
    },
    {
        month_year: 'May 2025',
        promotion_id: '160',
        promotion_name: 'Memorial Day 7',
        bonus_type: 'Memorial Day 7',
        currency: 'USD',
        total_claimed_user: 290,
        unique_players: 230,
        total_bonus_amount: 65000.0,
        turnover_required: 1700000.0,
        turnover_completed: 750000.0,
        released_amount: 24000.0,
        forfeited_amount: 45000.0,
        active_bonuses: 36,
    },
    {
        month_year: 'June 2025',
        promotion_id: '130',
        promotion_name: 'Summer Blowout',
        bonus_type: 'Summer Blowout',
        currency: 'USD',
        total_claimed_user: 300,
        unique_players: 250,
        total_bonus_amount: 72000.0,
        turnover_required: 1900000.0,
        turnover_completed: 800000.0,
        released_amount: 25000.0,
        forfeited_amount: 48000.0,
        active_bonuses: 40,
    },
    {
        month_year: 'July 2025',
        promotion_id: '170',
        promotion_name: 'Independence Day 8',
        bonus_type: 'Independence Day 8',
        currency: 'USD',
        total_claimed_user: 320,
        unique_players: 270,
        total_bonus_amount: 78000.0,
        turnover_required: 2000000.0,
        turnover_completed: 850000.0,
        released_amount: 28000.0,
        forfeited_amount: 52000.0,
        active_bonuses: 42,
    },
    {
        month_year: 'August 2025',
        promotion_id: '110',
        promotion_name: 'Back to School 9',
        bonus_type: 'Back to School 9',
        currency: 'USD',
        total_claimed_user: 240,
        unique_players: 195,
        total_bonus_amount: 52000.0,
        turnover_required: 1400000.0,
        turnover_completed: 620000.0,
        released_amount: 16000.0,
        forfeited_amount: 34000.0,
        active_bonuses: 26,
    },
    {
        month_year: 'September 2025',
        promotion_id: '180',
        promotion_name: 'Labor Day 10',
        bonus_type: 'Labor Day 10',
        currency: 'USD',
        total_claimed_user: 310,
        unique_players: 260,
        total_bonus_amount: 68000.0,
        turnover_required: 1850000.0,
        turnover_completed: 780000.0,
        released_amount: 23000.0,
        forfeited_amount: 46000.0,
        active_bonuses: 38,
    },
    {
        month_year: 'October 2025',
        promotion_id: '190',
        promotion_name: 'Halloween Special 11',
        bonus_type: 'Halloween Special 11',
        currency: 'USD',
        total_claimed_user: 330,
        unique_players: 280,
        total_bonus_amount: 82000.0,
        turnover_required: 2100000.0,
        turnover_completed: 900000.0,
        released_amount: 30000.0,
        forfeited_amount: 55000.0,
        active_bonuses: 45,
    },
];

export function getMockPromotionBonusClaimandReleaseReportMonthly({
    page = 1,
    pageSize = 10,
    month,
    year,
    promotionName,
}: FetchPromotionBonusClaimandReleaseReportMonthlyParams): PromotionBonusClaimandReleaseReportMonthlyResponse {
    const normalizedPromotionName = promotionName?.trim().toLowerCase();

    const filtered = mockPromotionBonusClaimRelease.filter((item) => {
        const itemDate = new Date(item.month_year);
        const itemMonth = (itemDate.getMonth() + 1).toString();
        const itemYear = itemDate.getFullYear().toString();

        const matchesMonth = month ? itemMonth === month : true;
        const matchesYear = year ? itemYear === year : true;

        const matchesPromotionName = normalizedPromotionName
            ? item.promotion_name.toLowerCase().includes(normalizedPromotionName)
            : true;

        return matchesMonth && matchesYear && matchesPromotionName;
    });

    const totalRecords = filtered.length;
    const totalPages = Math.max(1, Math.ceil(totalRecords / pageSize));
    const start = (page - 1) * pageSize;
    const end = start + pageSize;

    const data = filtered.slice(start, end);

    return {
        data,
        page,
        page_size: pageSize,
        total_records: totalRecords,
        total_pages: totalPages,
    };
}

export function getMockPromotionBonusClaimandReleaseReportMonthlyForExport({
    month,
    year,
    promotionName,
}: Partial<FetchPromotionBonusClaimandReleaseReportMonthlyParams> = {}): PromotionBonusClaimandReleaseReportMonthly[] {
    const normalizedPromotionName = promotionName?.trim().toLowerCase();

    return mockPromotionBonusClaimRelease.filter((item) => {
        const itemDate = new Date(item.month_year);
        const itemMonth = (itemDate.getMonth() + 1).toString();
        const itemYear = itemDate.getFullYear().toString();

        const matchesMonth = month ? itemMonth === month : true;
        const matchesYear = year ? itemYear === year : true;

        const matchesPromotionName = normalizedPromotionName
            ? item.promotion_name.toLowerCase().includes(normalizedPromotionName)
            : true;

        return matchesMonth && matchesYear && matchesPromotionName;
    });
}
