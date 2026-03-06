import {
    FetchmultiLevelAffiliateStructureMonthlyReportParams,
    multiLevelAffiliateStructureMonthlyReport,
    multiLevelAffiliateStructureMonthlyReportResponse,
} from '@/data/api/Reports/multiLevelAffiliateStructureMonthlyReportTable';

export const multiLevelAffiliateStructureMonthlyReportMockData: multiLevelAffiliateStructureMonthlyReport[] =
    [
        {
            month_year: 'January 2025',
            affiliate_id: 'a1f1b2c3-1111-4444-8888-000000000001',
            affiliate_name: 'Alpha Affiliate',
            level: 1,
            path: ['1234'],
            parent_affiliate_name: '',
            no_of_direct_players: 120,
            no_of_sub_affiliates: 2,
            total_network_players: 260,
            commission_from_players: 4500,
            commission_from_sub_affiliates: 1800,
            total_commission: 6300,
        },
        {
            month_year: 'January 2025',
            affiliate_id: 'b2c3d4e5-2222-4444-8888-000000000002',
            affiliate_name: 'Beta Affiliate',
            level: 2,
            path: ['1234', '5678'],
            parent_affiliate_name: 'Alpha Affiliate',
            no_of_direct_players: 80,
            no_of_sub_affiliates: 1,
            total_network_players: 140,
            commission_from_players: 3000,
            commission_from_sub_affiliates: 900,
            total_commission: 3900,
        },
        {
            month_year: 'January 2025',
            affiliate_id: 'c3d4e5f6-3333-4444-8888-000000000003',
            affiliate_name: 'Gamma Affiliate',
            level: 2,
            path: ['1234', '5678'],
            parent_affiliate_name: 'Alpha Affiliate',
            no_of_direct_players: 60,
            no_of_sub_affiliates: 0,
            total_network_players: 60,
            commission_from_players: 2200,
            commission_from_sub_affiliates: 0,
            total_commission: 2200,
        },
        {
            month_year: 'January 2025',
            affiliate_id: 'd4e5f6g7-4444-4444-8888-000000000004',
            affiliate_name: 'Delta Affiliate',
            level: 3,
            path: ['1234', '5678', '9101'],
            parent_affiliate_name: 'Beta Affiliate',
            no_of_direct_players: 40,
            no_of_sub_affiliates: 0,
            total_network_players: 40,
            commission_from_players: 1500,
            commission_from_sub_affiliates: 0,
            total_commission: 1500,
        },
        {
            month_year: 'December 2024',
            affiliate_id: 'a1f1b2c3-1111-4444-8888-000000000001',
            affiliate_name: 'Alpha Affiliate',
            level: 1,
            path: ['1234'],
            parent_affiliate_name: '',
            no_of_direct_players: 110,
            no_of_sub_affiliates: 2,
            total_network_players: 240,
            commission_from_players: 4200,
            commission_from_sub_affiliates: 1600,
            total_commission: 5800,
        },
        {
            month_year: 'December 2024',
            affiliate_id: 'b2c3d4e5-2222-4444-8888-000000000002',
            affiliate_name: 'Beta Affiliate',
            level: 2,
            path: ['1234', '5678'],
            parent_affiliate_name: 'Alpha Affiliate',
            no_of_direct_players: 75,
            no_of_sub_affiliates: 1,
            total_network_players: 130,
            commission_from_players: 2800,
            commission_from_sub_affiliates: 850,
            total_commission: 3650,
        },
        {
            month_year: 'November 2024',
            affiliate_id: 'e5f6g7h8-5555-4444-8888-000000000005',
            affiliate_name: 'Epsilon Affiliate',
            level: 1,
            path: ['9999'],
            parent_affiliate_name: '',
            no_of_direct_players: 200,
            no_of_sub_affiliates: 3,
            total_network_players: 400,
            commission_from_players: 7500,
            commission_from_sub_affiliates: 3200,
            total_commission: 10700,
        },
        {
            month_year: 'November 2024',
            affiliate_id: 'f6g7h8i9-6666-4444-8888-000000000006',
            affiliate_name: 'Zeta Affiliate',
            level: 2,
            path: ['9999', '1010'],
            parent_affiliate_name: 'Epsilon Affiliate',
            no_of_direct_players: 90,
            no_of_sub_affiliates: 2,
            total_network_players: 150,
            commission_from_players: 3400,
            commission_from_sub_affiliates: 1100,
            total_commission: 4500,
        },
    ];

export async function getMockMultiLevelAffiliateStructureMonthlyReport({
    month,
    year,
    affiliateName,
    page,
    pageSize,
}: FetchmultiLevelAffiliateStructureMonthlyReportParams): Promise<multiLevelAffiliateStructureMonthlyReportResponse> {
    const filtered = multiLevelAffiliateStructureMonthlyReportMockData.filter((item) => {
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
        const monthValue = optionsMonths.find(
            (opt) => opt.label === item.month_year.split(' ')[0],
        )?.value;
        const matchesMonth = !month || monthValue === month;
        const matchesYear = !year || item.month_year.split(' ')[1] === year;
        const matchesAffiliateName =
            !affiliateName ||
            item.affiliate_name.trim().toLowerCase().includes(affiliateName.trim().toLowerCase());
        return matchesMonth && matchesYear && matchesAffiliateName;
    });

    const total_records = filtered.length;
    const total_pages = Math.ceil(total_records / pageSize);
    const start = (page - 1) * pageSize;
    const data = filtered.slice(start, start + pageSize);

    return {
        data,
        page,
        page_size: pageSize,
        total_records,
        total_pages,
    };
}

export function getMockMultiLevelAffiliateStructureMonthlyReportForExport({
    month,
    year,
    affiliateName,
}: Omit<
    FetchmultiLevelAffiliateStructureMonthlyReportParams,
    'page' | 'pageSize'
>): multiLevelAffiliateStructureMonthlyReport[] {
    const filtered = multiLevelAffiliateStructureMonthlyReportMockData.filter((item) => {
        const matchesMonth = !month || item.month_year.split('-')[1] === month.padStart(2, '0');
        const matchesYear = !year || item.month_year.split('-')[0] === year;
        const matchesAffiliateName =
            !affiliateName ||
            item.affiliate_name.trim().toLowerCase().includes(affiliateName.trim().toLowerCase());
        return matchesMonth && matchesYear && matchesAffiliateName;
    });

    return filtered;
}
