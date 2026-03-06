import {
    FetchMonthlyDetailedBonusCostBreakdownUSDParams,
    MonthlyDetailedBonusCostBreakdownUSD,
    MonthlyDetailedBonusCostBreakdownUSDResponse,
} from '@/data/api/Reports/monthlyDetailedBonusCostBreakdownUSD';

interface MockMonthlyDetailedBonusCostBreakdownUSDData
    extends MonthlyDetailedBonusCostBreakdownUSD {
    month_year: string;
}

const mockBonusCostBreakdown: MockMonthlyDetailedBonusCostBreakdownUSDData[] = [
    {
        month_year: '11 2024',
        bonus_type: 'Referral Bonus',
        amount_usd: 48266.0,
        percentage_of_total: 27.08,
    },
    {
        month_year: '11 2024',
        bonus_type: 'Welcome Bonus',
        amount_usd: 35500.0,
        percentage_of_total: 19.92,
    },
    {
        month_year: '11 2024',
        bonus_type: 'Deposit Match Bonus',
        amount_usd: 28750.0,
        percentage_of_total: 16.13,
    },
    {
        month_year: '11 2024',
        bonus_type: 'Annual Performance Bonus',
        amount_usd: 15000.0,
        percentage_of_total: 8.42,
    },
    {
        month_year: '11 2024',
        bonus_type: 'Employee of the Month',
        amount_usd: 5000.0,
        percentage_of_total: 2.81,
    },
    {
        month_year: '11 2024',
        bonus_type: 'Project Completion Bonus',
        amount_usd: 3500.0,
        percentage_of_total: 1.96,
    },
    {
        month_year: '11 2024',
        bonus_type: 'Training Incentive',
        amount_usd: 2000.0,
        percentage_of_total: 1.12,
    },
    {
        month_year: '11 2024',
        bonus_type: 'Cashback Bonus',
        amount_usd: 22500.0,
        percentage_of_total: 12.63,
    },
    {
        month_year: '11 2024',
        bonus_type: 'VIP Loyalty Bonus',
        amount_usd: 12733.0,
        percentage_of_total: 7.14,
    },
    {
        month_year: '11 2024',
        bonus_type: 'Free Spin Bonus',
        amount_usd: 5000.0,
        percentage_of_total: 2.81,
    },
    {
        month_year: '12 2024',
        bonus_type: 'Referral Bonus',
        amount_usd: 52340.0,
        percentage_of_total: 25.45,
    },
    {
        month_year: '12 2024',
        bonus_type: 'Welcome Bonus',
        amount_usd: 41200.0,
        percentage_of_total: 20.04,
    },
    {
        month_year: '12 2024',
        bonus_type: 'Deposit Match Bonus',
        amount_usd: 33800.0,
        percentage_of_total: 16.44,
    },
    {
        month_year: '12 2024',
        bonus_type: 'Holiday Special Bonus',
        amount_usd: 25000.0,
        percentage_of_total: 12.16,
    },
    {
        month_year: '12 2024',
        bonus_type: 'Cashback Bonus',
        amount_usd: 28500.0,
        percentage_of_total: 13.86,
    },
    {
        month_year: '12 2024',
        bonus_type: 'VIP Loyalty Bonus',
        amount_usd: 15660.0,
        percentage_of_total: 7.62,
    },
    {
        month_year: '12 2024',
        bonus_type: 'Free Spin Bonus',
        amount_usd: 9100.0,
        percentage_of_total: 4.43,
    },
    {
        month_year: '1 2025',
        bonus_type: 'Referral Bonus',
        amount_usd: 45120.0,
        percentage_of_total: 26.82,
    },
    {
        month_year: '1 2025',
        bonus_type: 'Welcome Bonus',
        amount_usd: 38900.0,
        percentage_of_total: 23.12,
    },
    {
        month_year: '1 2025',
        bonus_type: 'Deposit Match Bonus',
        amount_usd: 29500.0,
        percentage_of_total: 17.53,
    },
    {
        month_year: '1 2025',
        bonus_type: 'New Year Bonus',
        amount_usd: 18000.0,
        percentage_of_total: 10.7,
    },
    {
        month_year: '1 2025',
        bonus_type: 'Cashback Bonus',
        amount_usd: 21800.0,
        percentage_of_total: 12.96,
    },
    {
        month_year: '1 2025',
        bonus_type: 'VIP Loyalty Bonus',
        amount_usd: 14930.0,
        percentage_of_total: 8.87,
    },
];

export function getMockMonthlyDetailedBonusCostBreakdownUSD({
    month,
    year,
}: FetchMonthlyDetailedBonusCostBreakdownUSDParams): MonthlyDetailedBonusCostBreakdownUSDResponse {
    const filtered = mockBonusCostBreakdown.filter((item) => {
        const [itemMonth, itemYear] = item.month_year.split(' ');
        const matchesMonth = month ? itemMonth === month : true;

        const matchesYear = year ? itemYear === year : true;

        return matchesMonth && matchesYear;
    });

    const data = filtered;
    const total_bonus_costs = filtered.reduce((sum, item) => sum + item.amount_usd, 0);
    const total_bonus_percentage = 100.0;

    return {
        data,
        total_bonus_costs,
        total_bonus_percentage,
    };
}

export function exportMockMonthlyDetailedBonusCostBreakdownUSD({
    month,
    year,
}: FetchMonthlyDetailedBonusCostBreakdownUSDParams): void {
    const reportData = getMockMonthlyDetailedBonusCostBreakdownUSD({ month, year });

    const csvContent = [
        ['Month Year', 'Bonus Type', 'Amount (USD)', 'Percentage of Total Bonus (%)'],
        ...reportData.data.map((item) => {
            const it = item as MockMonthlyDetailedBonusCostBreakdownUSDData;
            return [it.month_year, it.bonus_type, it.amount_usd, it.percentage_of_total];
        }),
        [],
        ['Total Amount (USD)', reportData.total_bonus_costs],
        ['Total Percentage of Total Bonus (%)', reportData.total_bonus_percentage],
    ]
        .map((e) => e.join(','))
        .join('\n');

    const filename = `monthly-detailed-bonus-cost-breakdown-usd${month && year ? `-${month}-${year}` : ''}.csv`;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
}
