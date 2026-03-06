'use client';

import dynamic from 'next/dynamic';
import { notFound, useParams } from 'next/navigation';

const GameRtpProviderPerformance = dynamic(
    () => import('@/components/Reports/dailyGameRTPProviderPerformance/page'),
    {
        loading: () => <div>Loading...</div>,
    },
);
const DailyGGRReport = dynamic(() => import('@/components/Reports/dailyGGRReportByGameType/page'), {
    loading: () => <div>Loading...</div>,
});
const DailyNGRReport = dynamic(() => import('@/components/Reports/dailyNGRReport/page'), {
    loading: () => <div>Loading...</div>,
});
const DailyNGRBreakdown = dynamic(() => import('@/components/Reports/dailyNGRBreakdown/page'), {
    loading: () => <div>Loading...</div>,
});
const MonthlyDetailedBonusCostBreakdownUSD = dynamic(
    () => import('@/components/Reports/monthlyDetailedBonusCostBreakdownUSD/page'),
    {
        loading: () => <div>Loading...</div>,
    },
);
const AffiliateCommissionPerformanceReportPage = dynamic(
    () => import('@/components/Reports/affiliateCommissionPerformanceReport/page'),
    {
        loading: () => <div>Loading...</div>,
    },
);
const ReferralCommissionAndProfitSharingReportsMonthly = dynamic(
    () => import('@/components/Reports/referralCommissionAndProfitSharingReportsMonthly/page'),
    {
        loading: () => <div>Loading...</div>,
    },
);
const PromotionBonusClaimandReleaseReportMonthly = dynamic(
    () => import('@/components/Reports/promotionBonusClaimandReleaseReportMonthly/page'),
    {
        loading: () => <div>Loading...</div>,
    },
);
const MultiLevelAffiliateStructureMonthlyReportPage = dynamic(
    () => import('@/components/Reports/multiLevelAffiliateStructureMonthlyReport/page'),
    {
        loading: () => <div>Loading...</div>,
    },
);
const MonthlyTrafficSourcePerformancePage = dynamic(
    () => import('@/components/Reports/monthlyTrafficSourcePerformance/page'),
    {
        loading: () => <div>Loading...</div>,
    },
);
const OperatorPlayerBetHistoryPage = dynamic(
    () => import('@/components/Reports/operatorPlayerBetHistory/page'),
    {
        loading: () => <div>Loading...</div>,
    },
);
const CashRebateBackTransactionReview = dynamic(
    () => import('@/components/Reports/cashRebateBackTransactionReview/page'),
    {
        loading: () => <div>Loading...</div>,
    },
);

const pageMap = {
    gameRTPProviderPerformance: GameRtpProviderPerformance,
    dailyGGRReport: DailyGGRReport,
    dailyNGRReport: DailyNGRReport,
    dailyNGRBreakdown: DailyNGRBreakdown,
    monthlyDetailedBonusCostBreakdownUSD: MonthlyDetailedBonusCostBreakdownUSD,
    affiliateCommissionPerformanceReport: AffiliateCommissionPerformanceReportPage,
    referralCommissionAndProfitSharingReportsMonthly:
        ReferralCommissionAndProfitSharingReportsMonthly,
    promotionBonusClaimandReleaseReportMonthly: PromotionBonusClaimandReleaseReportMonthly,
    multiLevelAffiliateStructureMonthlyReport: MultiLevelAffiliateStructureMonthlyReportPage,
    monthlyTrafficSourcePerformance: MonthlyTrafficSourcePerformancePage,
    operatorPlayerBetHistory: OperatorPlayerBetHistoryPage,
    cashRebateBackTransactionReview: CashRebateBackTransactionReview,
} as const;

export default function ReportsSlugPage() {
    const { slug } = useParams<{ slug: keyof typeof pageMap }>();
    const PageComponent = pageMap[slug];

    if (!PageComponent) {
        notFound();
    }

    return <PageComponent />;
}
