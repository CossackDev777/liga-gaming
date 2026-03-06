import {
    AffiliateCommissionPerformanceReport,
    AffiliateCommissionPerformanceReportResponse,
    FetchAffiliateCommissionPerformanceReportParams,
} from '@/data/api/Reports/AffiliateCommissionPerformanceReportTable';

const AffiliateCommissionPerformanceReportMockData: AffiliateCommissionPerformanceReport[] = [
    {
        month_year: 'November 2024',
        affiliate_id: '100',
        affiliate_username: 'John Doe',
        level: 1,
        path: ['1092'],
        currency: 'USD',
        affiliate_program: 'CPA',
        affiliate_model: 'Tiered',
        commission_rate: 49.8,
        commission_earned: 6642.41,
        no_of_new_players: 26,
        no_of_active_players: 223,
        no_of_depositing_players: 48,
        total_bet_amount: 135978.31,
        total_ggr: 32723.37,
    },
    {
        month_year: 'December 2024',
        affiliate_id: '150',
        affiliate_username: 'Jane Smith',
        level: 2,
        path: ['1583'],
        currency: 'USD',
        affiliate_program: 'PPC',
        affiliate_model: 'Flat',
        commission_rate: 52.3,
        commission_earned: 9123.57,
        no_of_new_players: 31,
        no_of_active_players: 310,
        no_of_depositing_players: 62,
        total_bet_amount: 185456.72,
        total_ggr: 45987.15,
    },
    {
        month_year: 'January 2025',
        affiliate_id: '200',
        affiliate_username: 'Alice Brown',
        level: 3,
        path: ['2034'],
        currency: 'USD',
        affiliate_program: 'SEO',
        affiliate_model: 'Tiered',
        commission_rate: 47.1,
        commission_earned: 7890.9,
        no_of_new_players: 29,
        no_of_active_players: 285,
        no_of_depositing_players: 55,
        total_bet_amount: 175342.8,
        total_ggr: 34567.89,
    },
    {
        month_year: 'February 2025',
        affiliate_id: '120',
        affiliate_username: 'Johnson',
        level: 4,
        path: ['1190'],
        currency: 'USD',
        affiliate_program: 'Affiliate',
        affiliate_model: 'Tiered',
        commission_rate: 50.2,
        commission_earned: 5678.3,
        no_of_new_players: 24,
        no_of_active_players: 220,
        no_of_depositing_players: 39,
        total_bet_amount: 120378.14,
        total_ggr: 28456.0,
    },
    {
        month_year: 'March 2025',
        affiliate_id: '250',
        affiliate_username: 'Wilson',
        level: 5,
        path: ['2150'],
        currency: 'USD',
        affiliate_program: 'SEO',
        affiliate_model: 'Flat',
        commission_rate: 55.0,
        commission_earned: 11345.78,
        no_of_new_players: 36,
        no_of_active_players: 350,
        no_of_depositing_players: 70,
        total_bet_amount: 210987.9,
        total_ggr: 56789.12,
    },
    {
        month_year: 'April 2025',
        affiliate_id: '180',
        affiliate_username: 'Oliver Lewis',
        level: 6,
        path: ['1670'],
        currency: 'USD',
        affiliate_program: 'CPA',
        affiliate_model: 'Tiered',
        commission_rate: 48.5,
        commission_earned: 8987.45,
        no_of_new_players: 33,
        no_of_active_players: 325,
        no_of_depositing_players: 58,
        total_bet_amount: 140345.67,
        total_ggr: 42123.45,
    },
    {
        month_year: 'May 2025',
        affiliate_id: '220',
        affiliate_username: 'Martinez',
        level: 7,
        path: ['2012'],
        currency: 'USD',
        affiliate_program: 'CPA',
        affiliate_model: 'Tiered',
        commission_rate: 53.8,
        commission_earned: 9876.54,
        no_of_new_players: 30,
        no_of_active_players: 310,
        no_of_depositing_players: 65,
        total_bet_amount: 190234.56,
        total_ggr: 48765.43,
    },
];

export function getMockAffiliateCommissionPerformanceReport({
    page = 1,
    pageSize = 10,
    month,
    year,
    affiliateId,
    affiliateUsername,
}: FetchAffiliateCommissionPerformanceReportParams): AffiliateCommissionPerformanceReportResponse {
    const normalizedUsername = affiliateUsername?.trim().toLowerCase();

    const filteredData = AffiliateCommissionPerformanceReportMockData.filter((report) => {
        const matchesMonth = month
            ? report.month_year.split(' ')[0] ===
              new Date(0, Number(month) - 1).toLocaleString('en-US', { month: 'long' })
            : true;
        const matchesYear = year ? report.month_year.split(' ')[1] === year.toString() : true;
        const matchesAffiliateId = affiliateId ? report.affiliate_id === affiliateId : true;
        const matchesAffiliateUsername = normalizedUsername
            ? report.affiliate_username.toLowerCase().includes(normalizedUsername)
            : true;

        return matchesMonth && matchesYear && matchesAffiliateId && matchesAffiliateUsername;
    });

    const totalRecords = filteredData.length;
    const totalPages = Math.max(1, Math.ceil(totalRecords / pageSize));
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const paginatedData = filteredData.slice(startIndex, endIndex);

    return {
        data: paginatedData,
        page,
        page_size: pageSize,
        total_records: totalRecords,
        total_pages: totalPages,
    };
}
