import type {
    DailyNGRReport,
    DailyNGRReportsResponse,
    FetchDailyNGRReportsParams,
} from '@/data/api/Reports/dailyNGRReportTable';

const dailyNGRReportMockData: DailyNGRReport[] = [
    {
        report_date: '2025-06-20',
        currency: 'USD',
        total_bet_amount: 4607,
        total_win_amount: 4607,
        ggr: 151858,
        bonus_costs: 10748.34,
        affiliate_commissions: 6642.41,
        other_costs: 2930.6,
        ngr: 6642.41,
    },
    {
        report_date: '2025-06-20',
        currency: 'USD',
        total_bet_amount: 4220,
        total_win_amount: 4220,
        ggr: 4591,
        bonus_costs: 965.88,
        affiliate_commissions: 598.36,
        other_costs: 748.49,
        ngr: 598.36,
    },
    {
        report_date: '2025-06-20',
        currency: 'THB',
        total_bet_amount: 4591,
        total_win_amount: 4591,
        ggr: 3302,
        bonus_costs: 2665.61,
        affiliate_commissions: 986.63,
        other_costs: 2054.58,
        ngr: 986.63,
    },
    {
        report_date: '2025-06-20',
        currency: 'MYR',
        total_bet_amount: 2111,
        total_win_amount: 2111,
        ggr: 452715,
        bonus_costs: 3973.73,
        affiliate_commissions: 3938.8,
        other_costs: 3270.52,
        ngr: 3938.8,
    },
    {
        report_date: '2025-06-20',
        currency: 'THB',
        total_bet_amount: 2327,
        total_win_amount: 2327,
        ggr: 4014,
        bonus_costs: 3743.41,
        affiliate_commissions: 3813.34,
        other_costs: 2451.77,
        ngr: 3813.34,
    },
    {
        report_date: '2025-06-20',
        currency: 'THB',
        total_bet_amount: 4794,
        total_win_amount: 4794,
        ggr: 2327,
        bonus_costs: 1577.52,
        affiliate_commissions: 655.16,
        other_costs: 1264.23,
        ngr: 655.16,
    },
    {
        report_date: '2025-06-20',
        currency: 'THB',
        total_bet_amount: 3302,
        total_win_amount: 3302,
        ggr: 4220,
        bonus_costs: 3116.41,
        affiliate_commissions: 1705.06,
        other_costs: 1222.12,
        ngr: 1705.06,
    },
    {
        report_date: '2025-06-20',
        currency: 'MYR',
        total_bet_amount: 3562,
        total_win_amount: 3562,
        ggr: 4607,
        bonus_costs: 6768.08,
        affiliate_commissions: 1100.78,
        other_costs: 316.4,
        ngr: 1100.78,
    },
    {
        report_date: '2025-06-20',
        currency: 'MYR',
        total_bet_amount: 3370,
        total_win_amount: 3370,
        ggr: 593169,
        bonus_costs: 2161.96,
        affiliate_commissions: 1808.09,
        other_costs: 2548.99,
        ngr: 1808.09,
    },
    {
        report_date: '2025-06-20',
        currency: 'THB',
        total_bet_amount: 4014,
        total_win_amount: 4014,
        ggr: 4014,
        bonus_costs: 4196.01,
        affiliate_commissions: 4196.01,
        other_costs: 316.4,
        ngr: 4196.01,
    },
];

export function getMockDailyNGRReports({
    page,
    pageSize,
    startDate,
    endDate,
    currencies,
}: FetchDailyNGRReportsParams): DailyNGRReportsResponse {
    const filteredData = dailyNGRReportMockData.filter((report) => {
        const matchesCurrency =
            !currencies || currencies.length === 0 || currencies.includes(report.currency);
        const matchesStartDate = !startDate || report.report_date >= startDate;
        const matchesEndDate = !endDate || report.report_date <= endDate;

        return matchesCurrency && matchesStartDate && matchesEndDate;
    });

    const totalRecords = filteredData.length;
    const totalPages = Math.max(1, Math.ceil(totalRecords / pageSize));
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const paginatedData = filteredData.slice(startIndex, endIndex);

    return {
        data: paginatedData,
        pagination: {
            page: page,
            page_size: pageSize,
            total_records: totalRecords,
            total_pages: totalPages,
        },
    };
}
