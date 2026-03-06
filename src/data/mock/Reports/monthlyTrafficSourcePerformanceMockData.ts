import {
    ExportMonthlyTrafficSourcePerformanceParams,
    FetchMonthlyTrafficSourcePerformanceParams,
    MonthlyTrafficSourcePerformance,
    MonthlyTrafficSourcePerformanceResponse,
} from '@/data/api/Reports/monthlyTrafficSourcePerformanceTable';

const monthlyTrafficSourcePerformanceMockData: MonthlyTrafficSourcePerformance[] = [
    {
        month_year: 'November 2024',
        source_type: 'google_organic',
        affiliate_id: 'AFF1001',
        no_players: 342,
        visitor: 1823,
        session: 2456,
        count_ftd: 28,
        currency: 'USD',
        total_deposits: 45320.5,
        total_ggr: 28450.3,
        avg_deposit: 162.56,
    },
    {
        month_year: 'December 2024',
        source_type: 'facebook_ads',
        affiliate_id: 'AFF1002',
        no_players: 400,
        visitor: 2150,
        session: 2800,
        count_ftd: 35,
        currency: 'USD',
        total_deposits: 51000.0,
        total_ggr: 32000.0,
        avg_deposit: 175.0,
    },
    {
        month_year: 'January 2025',
        source_type: 'email_marketing',
        affiliate_id: 'AFF1003',
        no_players: 450,
        visitor: 2300,
        session: 2980,
        count_ftd: 40,
        currency: 'USD',
        total_deposits: 58000.75,
        total_ggr: 34500.1,
        avg_deposit: 180.25,
    },
    {
        month_year: 'February 2025',
        source_type: 'direct_traffic',
        affiliate_id: 'AFF1004',
        no_players: 500,
        visitor: 2500,
        session: 3100,
        count_ftd: 50,
        currency: 'USD',
        total_deposits: 62000.6,
        total_ggr: 36000.2,
        avg_deposit: 190.3,
    },
    {
        month_year: 'March 2025',
        source_type: 'referral',
        affiliate_id: 'AFF1005',
        no_players: 550,
        visitor: 2700,
        session: 3250,
        count_ftd: 55,
        currency: 'USD',
        total_deposits: 65000.8,
        total_ggr: 37000.5,
        avg_deposit: 195.4,
    },
    {
        month_year: 'April 2025',
        source_type: 'search_engine',
        affiliate_id: 'AFF1006',
        no_players: 600,
        visitor: 2900,
        session: 3400,
        count_ftd: 60,
        currency: 'USD',
        total_deposits: 68000.9,
        total_ggr: 38000.6,
        avg_deposit: 200.5,
    },
    {
        month_year: 'May 2025',
        source_type: 'content_marketing',
        affiliate_id: 'AFF1007',
        no_players: 650,
        visitor: 3100,
        session: 3550,
        count_ftd: 65,
        currency: 'USD',
        total_deposits: 70000.0,
        total_ggr: 39000.7,
        avg_deposit: 205.6,
    },
    {
        month_year: 'June 2025',
        source_type: 'social_media',
        affiliate_id: 'AFF1008',
        no_players: 700,
        visitor: 3300,
        session: 3700,
        count_ftd: 70,
        currency: 'USD',
        total_deposits: 72000.1,
        total_ggr: 40000.8,
        avg_deposit: 210.7,
    },
    {
        month_year: 'July 2025',
        source_type: 'google_organic',
        affiliate_id: 'AFF1009',
        no_players: 720,
        visitor: 3450,
        session: 3850,
        count_ftd: 75,
        currency: 'USD',
        total_deposits: 74500.25,
        total_ggr: 41500.35,
        avg_deposit: 215.8,
    },
    {
        month_year: 'August 2025',
        source_type: 'facebook_ads',
        affiliate_id: 'AFF1010',
        no_players: 780,
        visitor: 3600,
        session: 4000,
        count_ftd: 80,
        currency: 'USD',
        total_deposits: 78000.5,
        total_ggr: 43000.4,
        avg_deposit: 220.9,
    },
    {
        month_year: 'September 2025',
        source_type: 'email_marketing',
        affiliate_id: 'AFF1011',
        no_players: 820,
        visitor: 3750,
        session: 4150,
        count_ftd: 85,
        currency: 'USD',
        total_deposits: 81500.75,
        total_ggr: 45500.55,
        avg_deposit: 226.0,
    },
    {
        month_year: 'October 2025',
        source_type: 'direct_traffic',
        affiliate_id: 'AFF1012',
        no_players: 860,
        visitor: 3900,
        session: 4300,
        count_ftd: 90,
        currency: 'USD',
        total_deposits: 85000.0,
        total_ggr: 48000.65,
        avg_deposit: 231.1,
    },
];

export function getMockMonthlyTrafficSourcePerformance({
    page = 1,
    pageSize = 10,
    month,
    year,
    affiliateCode,
}: FetchMonthlyTrafficSourcePerformanceParams): MonthlyTrafficSourcePerformanceResponse {
    const optionsMonths = [
        { label: 'January', value: '1' },
        { label: 'February', value: '2' },
        { label: 'March', value: '3' },
        { label: 'April', value: '4' },
        { label: 'May', value: '5' },
        { label: 'June', value: '6' },
        { label: 'July', value: '7' },
        { label: 'August', value: '8' },
        { label: 'September', value: '9' },
        { label: 'October', value: '10' },
        { label: 'November', value: '11' },
        { label: 'December', value: '12' },
    ];

    const filteredData = monthlyTrafficSourcePerformanceMockData.filter((report) => {
        const [reportMonth, reportYear] = report.month_year.split(' ');
        const translatedReportMonth = optionsMonths.find((m) => m.label === reportMonth)?.value;
        const matchesMonth = month ? translatedReportMonth === month : true;
        const matchesYear = year ? reportYear === year : true;
        const matchesAffiliateCode = affiliateCode
            ? report.affiliate_id.toLowerCase().includes(affiliateCode.toLowerCase())
            : true;

        return matchesMonth && matchesYear && matchesAffiliateCode;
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

export function exportMockMonthlyTrafficSourcePerformance({
    month,
    year,
    affiliateCode,
}: Omit<ExportMonthlyTrafficSourcePerformanceParams, 'format'>): MonthlyTrafficSourcePerformance[] {
    return monthlyTrafficSourcePerformanceMockData.filter((report) => {
        const [reportMonth, reportYear] = report.month_year.split(' ');
        const matchesMonth = month ? reportMonth === month : true;
        const matchesYear = year ? reportYear === year : true;
        const matchesAffiliateCode = affiliateCode
            ? report.affiliate_id.toLowerCase().includes(affiliateCode.toLowerCase())
            : true;

        return matchesMonth && matchesYear && matchesAffiliateCode;
    });
}
