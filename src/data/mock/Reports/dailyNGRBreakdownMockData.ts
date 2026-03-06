import type {
    DailyNGRBreakdownResponse,
    FetchDailyNGRBreakdownParams,
} from '@/data/api/Reports/dailyNGRBreakdownTable';

const mockData: DailyNGRBreakdownResponse = {
    currency: {
        EUR: [
            {
                content: [
                    {
                        report_date: '2025-12-05',
                        ggr: 425,
                        bonus_costs: 42.5,
                        affiliate_commissions: 63.75,
                        other_costs: 21.25,
                        ngr: 297.5,
                    },
                    {
                        report_date: '2025-12-04',
                        ggr: 390,
                        bonus_costs: 39,
                        affiliate_commissions: 58.5,
                        other_costs: 19.5,
                        ngr: 273,
                    },
                    {
                        report_date: '2025-12-03',
                        ggr: 460,
                        bonus_costs: 46,
                        affiliate_commissions: 69,
                        other_costs: 23,
                        ngr: 322,
                    },
                    {
                        report_date: '2025-11-30',
                        ggr: 490,
                        bonus_costs: 49,
                        affiliate_commissions: 73.5,
                        other_costs: 24.5,
                        ngr: 343,
                    },
                ],
                sub_total_ggr: 1765,
                sub_total_bonus_costs: 176.5,
                sub_total_affiliate_commissions: 264.75,
                sub_total_other_costs: 88.25,
                sub_total_ngr: 1235.5,
            },
        ],
        THB: [
            {
                content: [
                    {
                        report_date: '2025-12-05',
                        ggr: 754250,
                        bonus_costs: 75425,
                        affiliate_commissions: 113137.5,
                        other_costs: 37712.5,
                        ngr: 527975,
                    },
                    {
                        report_date: '2025-12-04',
                        ggr: 708400,
                        bonus_costs: 70840,
                        affiliate_commissions: 106260,
                        other_costs: 35420,
                        ngr: 495880,
                    },
                    {
                        report_date: '2025-12-03',
                        ggr: 779450,
                        bonus_costs: 77945,
                        affiliate_commissions: 116917.5,
                        other_costs: 38972.5,
                        ngr: 545615,
                    },
                    {
                        report_date: '2025-12-02',
                        ggr: 673110,
                        bonus_costs: 67311,
                        affiliate_commissions: 100966.5,
                        other_costs: 33655.5,
                        ngr: 471177,
                    },
                    {
                        report_date: '2025-12-01',
                        ggr: 611800,
                        bonus_costs: 61180,
                        affiliate_commissions: 91770,
                        other_costs: 30590,
                        ngr: 428260,
                    },
                    {
                        report_date: '2025-11-30',
                        ggr: 803600,
                        bonus_costs: 80360,
                        affiliate_commissions: 120540,
                        other_costs: 40180,
                        ngr: 562520,
                    },
                ],
                sub_total_ggr: 4330610,
                sub_total_bonus_costs: 433061,
                sub_total_affiliate_commissions: 649591.5,
                sub_total_other_costs: 216530.5,
                sub_total_ngr: 3031427,
            },
        ],
        USD: [
            {
                content: [
                    {
                        report_date: '2025-12-05',
                        ggr: 2932.5,
                        bonus_costs: 293.25,
                        affiliate_commissions: 439.88,
                        other_costs: 146.63,
                        ngr: 2052.74,
                    },
                    {
                        report_date: '2025-12-04',
                        ggr: 2612,
                        bonus_costs: 261.2,
                        affiliate_commissions: 391.8,
                        other_costs: 130.6,
                        ngr: 1828.4,
                    },
                    {
                        report_date: '2025-12-03',
                        ggr: 2880,
                        bonus_costs: 288,
                        affiliate_commissions: 432,
                        other_costs: 144,
                        ngr: 2016,
                    },
                    {
                        report_date: '2025-12-02',
                        ggr: 2480,
                        bonus_costs: 248,
                        affiliate_commissions: 372,
                        other_costs: 124,
                        ngr: 1736,
                    },
                    {
                        report_date: '2025-12-01',
                        ggr: 2320,
                        bonus_costs: 232,
                        affiliate_commissions: 348,
                        other_costs: 116,
                        ngr: 1624,
                    },
                    {
                        report_date: '2025-11-30',
                        ggr: 3000,
                        bonus_costs: 300,
                        affiliate_commissions: 450,
                        other_costs: 150,
                        ngr: 2100,
                    },
                ],
                sub_total_ggr: 16224.5,
                sub_total_bonus_costs: 1622.45,
                sub_total_affiliate_commissions: 2433.68,
                sub_total_other_costs: 811.23,
                sub_total_ngr: 11357.14,
            },
        ],
        GBP: [
            {
                content: [
                    {
                        report_date: '2025-11-30',
                        ggr: 325,
                        bonus_costs: 32.5,
                        affiliate_commissions: 48.75,
                        other_costs: 16.25,
                        ngr: 227.5,
                    },
                ],
                sub_total_ggr: 325,
                sub_total_bonus_costs: 32.5,
                sub_total_affiliate_commissions: 48.75,
                sub_total_other_costs: 16.25,
                sub_total_ngr: 227.5,
            },
        ],
    },
    grand_total: [
        {
            data: [
                {
                    currency: 'EUR',
                    ggr: 1906.2,
                    bonus_costs: 190.62,
                    affiliate_commissions: 285.93,
                    other_costs: 95.31,
                    ngr: 1334.34,
                },
                {
                    currency: 'THB',
                    ggr: 123731.71,
                    bonus_costs: 12373.17,
                    affiliate_commissions: 18559.76,
                    other_costs: 6186.59,
                    ngr: 86612.2,
                },
                {
                    currency: 'USD',
                    ggr: 16224.5,
                    bonus_costs: 1622.45,
                    affiliate_commissions: 2433.68,
                    other_costs: 811.23,
                    ngr: 11357.14,
                },
                {
                    currency: 'GBP',
                    ggr: 412.75,
                    bonus_costs: 41.28,
                    affiliate_commissions: 61.91,
                    other_costs: 20.64,
                    ngr: 288.93,
                },
            ],
            total_ggr: 142275.16,
            total_bonus_costs: 14227.52,
            total_affiliate_commissions: 21341.28,
            total_other_costs: 7113.77,
            total_ngr: 99592.61,
        },
    ],
};

export function getMockDailyNGRBreakdown({
    startDate,
    endDate,
}: FetchDailyNGRBreakdownParams): DailyNGRBreakdownResponse {
    const start = startDate ? new Date(startDate) : null;
    const end = endDate ? new Date(endDate) : null;

    const filteredCurrency = Object.fromEntries(
        Object.entries(mockData.currency)
            .map(([currency, breakdowns]) => [
                currency,
                breakdowns.map((breakdown) => ({
                    ...breakdown,
                    content: breakdown.content.filter((row) => {
                        const rowDate = new Date(row.report_date);
                        if (start && rowDate < start) return false;
                        if (end && rowDate > end) return false;
                        return true;
                    }),
                })),
            ])
            .filter(([, breakdowns]) =>
                (breakdowns as (typeof mockData.currency)[string]).some(
                    (b) => b.content.length > 0,
                ),
            ),
    );

    return {
        currency: filteredCurrency,
        grand_total: mockData.grand_total,
    };
}
