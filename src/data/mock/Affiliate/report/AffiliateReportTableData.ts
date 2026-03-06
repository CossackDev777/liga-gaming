import { AffiliateReportType } from '@/types/affiliateReportType';

const baseAffiliateReports: AffiliateReportType[] = [
    {
        year: 2025,
        month: 'Feb',
        currency: 'USD',
        revenue_amount: '100.00',
    },
    {
        year: 2024,
        month: 'Jan',
        currency: 'THB',
        revenue_amount: '250.00',
    },
    {
        year: 2024,
        month: 'Feb',
        currency: 'USD',
        revenue_amount: '300.00',
    },
    {
        year: 2024,
        month: 'Mar',
        currency: 'USD',
        revenue_amount: '350.00',
    },
    {
        year: 2024,
        month: 'Apr',
        currency: 'THB',
        revenue_amount: '400.00',
    },
    {
        year: 2024,
        month: 'May',
        currency: 'THB',
        revenue_amount: '450.00',
    },
];

export const getMockAffiliateReports = (): AffiliateReportType[] => {
    return baseAffiliateReports;
};
