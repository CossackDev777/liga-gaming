import {
    DailyGGRReportByGameType,
    DailyGGRReportByGameTypeResponse,
    FetchDailyGGRReportByGameTypeParams,
} from '@/data/api/Reports/dailyGGRReportByGameType';

const dailyGgrByCategoryMockData: DailyGGRReportByGameType[] = [
    {
        report_date: '2025-01-01',
        game_category: 'Slots',
        currency: 'EUR',
        total_bet_amount: 125000,
        ggr: 18500,
    },
    {
        report_date: '2025-01-01',
        game_category: 'Live Casino',
        currency: 'EUR',
        total_bet_amount: 98000,
        ggr: 14200,
    },
    {
        report_date: '2025-01-01',
        game_category: 'Sportsbook',
        currency: 'EUR',
        total_bet_amount: 210000,
        ggr: 27500,
    },
    {
        report_date: '2025-01-02',
        game_category: 'Slots',
        currency: 'EUR',
        total_bet_amount: 132500,
        ggr: 19200,
    },
    {
        report_date: '2025-01-02',
        game_category: 'Live Casino',
        currency: 'EUR',
        total_bet_amount: 101000,
        ggr: 15800,
    },
    {
        report_date: '2025-01-02',
        game_category: 'Sportsbook',
        currency: 'EUR',
        total_bet_amount: 225000,
        ggr: 30100,
    },
];

export function getMockDailyGGRReportByGameType({
    page = 1,
    pageSize = 10,
    startDate,
    endDate,
    gameCategories,
}: FetchDailyGGRReportByGameTypeParams): DailyGGRReportByGameTypeResponse {
    const filteredData = dailyGgrByCategoryMockData.filter((item) => {
        const matchesStartDate = !startDate || item.report_date >= startDate;
        const matchesEndDate = !endDate || item.report_date <= endDate;
        const matchesGameCategories =
            !gameCategories ||
            gameCategories.length === 0 ||
            gameCategories.includes(item.game_category);

        return matchesStartDate && matchesEndDate && matchesGameCategories;
    });

    const totalRecords = filteredData.length;
    const totalPages = Math.max(1, Math.ceil(totalRecords / pageSize));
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
