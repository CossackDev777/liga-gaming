import {
    DailyGameRTPProviderPerformance,
    DailyGameRTPProviderPerformanceResponse,
    FetchDailyGameRTPProviderPerformanceParams,
} from '@/data/api/Reports/dailyGameRTPProviderPerformanceTable';

export const dailyGameRTPProviderPerformanceMockData: DailyGameRTPProviderPerformance[] = [
    {
        report_date: '2025-06-20',
        game_name: 'MainTenant',
        provider_name: 'NetEnt',
        game_category: 'Slots',
        currency: 'USD',
        total_bet_count: 4607,
        total_bet_amount: 151858,
        total_pending_bet_amount: 0,
        total_win_amount: 4607,
        actual_rtp: 94.3,
        total_ggr: 151858,
    },
    {
        report_date: '2025-06-20',
        game_name: 'SubTenant99',
        provider_name: "Play'n GO",
        game_category: 'Live Casino',
        currency: 'USD',
        total_bet_count: 4220,
        total_bet_amount: 302774,
        total_pending_bet_amount: 0,
        total_win_amount: 4220,
        actual_rtp: 108.67,
        total_ggr: 4591,
    },
    {
        report_date: '2025-06-20',
        game_name: 'MainTenant',
        provider_name: 'NetEnt',
        game_category: 'Table Games',
        currency: 'THB',
        total_bet_count: 4591,
        total_bet_amount: 593169,
        total_pending_bet_amount: 0,
        total_win_amount: 4591,
        actual_rtp: 97.39,
        total_ggr: 3302,
    },
    {
        report_date: '2025-06-20',
        game_name: 'SubTenant99',
        provider_name: 'Evolution',
        game_category: 'Live Casino',
        currency: 'MYR',
        total_bet_count: 2111,
        total_bet_amount: 593169,
        total_pending_bet_amount: 0,
        total_win_amount: 2111,
        actual_rtp: 85.02,
        total_ggr: 452715,
    },
    {
        report_date: '2025-06-20',
        game_name: 'MainTenant',
        provider_name: "Play'n GO",
        game_category: 'Table Games',
        currency: 'THB',
        total_bet_count: 2327,
        total_bet_amount: 452715,
        total_pending_bet_amount: 0,
        total_win_amount: 2327,
        actual_rtp: 88.06,
        total_ggr: 4014,
    },
    {
        report_date: '2025-06-20',
        game_name: 'SubTenant99',
        provider_name: 'Evolution',
        game_category: 'Slots',
        currency: 'THB',
        total_bet_count: 4794,
        total_bet_amount: 356842,
        total_pending_bet_amount: 0,
        total_win_amount: 4794,
        actual_rtp: 102.16,
        total_ggr: 2327,
    },
    {
        report_date: '2025-06-20',
        game_name: 'MainTenant',
        provider_name: "Play'n GO",
        game_category: 'Table Games',
        currency: 'THB',
        total_bet_count: 3302,
        total_bet_amount: 4014,
        total_pending_bet_amount: 0,
        total_win_amount: 3302,
        actual_rtp: 88.0,
        total_ggr: 4220,
    },
    {
        report_date: '2025-06-20',
        game_name: 'SubTenant99',
        provider_name: 'Evolution',
        game_category: 'Table Games',
        currency: 'MYR',
        total_bet_count: 3562,
        total_bet_amount: 376818,
        total_pending_bet_amount: 0,
        total_win_amount: 3562,
        actual_rtp: 106.74,
        total_ggr: 4607,
    },
    {
        report_date: '2025-06-20',
        game_name: 'MainTenant',
        provider_name: 'NetEnt',
        game_category: 'Table Games',
        currency: 'MYR',
        total_bet_count: 3370,
        total_bet_amount: 441881,
        total_pending_bet_amount: 0,
        total_win_amount: 3370,
        actual_rtp: 104.41,
        total_ggr: 593169,
    },
    {
        report_date: '2025-06-20',
        game_name: 'SubTenant99',
        provider_name: 'NetEnt',
        game_category: 'Slots',
        currency: 'THB',
        total_bet_count: 4014,
        total_bet_amount: 2327,
        total_pending_bet_amount: 0,
        total_win_amount: 4014,
        actual_rtp: 102.5,
        total_ggr: 4014,
    },
];

export function getMockDailyGameRTPProviderPerformanceData({
    page,
    pageSize,
    startDate,
    endDate,
    search,
    gameCategories,
}: FetchDailyGameRTPProviderPerformanceParams): DailyGameRTPProviderPerformanceResponse {
    const filteredData = dailyGameRTPProviderPerformanceMockData.filter((item) => {
        const matchesSearch =
            !search ||
            item.game_name.trim().toLowerCase().includes(search.trim().toLowerCase()) ||
            item.provider_name.trim().toLowerCase().includes(search.trim().toLowerCase());
        const matchesGameCategory =
            !gameCategories ||
            gameCategories.length === 0 ||
            gameCategories.includes(item.game_category);
        const matchesStartDate = !startDate || item.report_date >= startDate;
        const matchesEndDate = !endDate || item.report_date <= endDate;

        return matchesSearch && matchesGameCategory && matchesStartDate && matchesEndDate;
    });

    const totalRecords = filteredData.length;
    const totalPages = Math.ceil(totalRecords / pageSize);
    const paginatedData = filteredData.slice((page - 1) * pageSize, page * pageSize);

    return {
        data: paginatedData,
        pagination: {
            page,
            page_size: pageSize,
            total_records: totalRecords,
            total_pages: totalPages,
        },
    };
}
