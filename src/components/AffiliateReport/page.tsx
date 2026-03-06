'use client';

import { useCallback, useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { useDispatch } from 'react-redux';
import WalletBalanceSummary from './walletBalanceSummary/page';
import AffiliateReportTableView from './affiliateReportTableView/page';
import { GetAffiliateReportResponse } from '@/types/affiliateReportType';
import { getAffiliateReport } from '@/data/api/AffiliateReport/affiliateReportApi';
import { setAffiliateReportTable } from '@/lib/store/slices/tableSlices/Affiliate/Report/affiliateReportTableSlice';

export default function AffiliateReport() {
    const t = useTranslations('affiliate');
    const dispatch = useDispatch();
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [totalCount, setTotalCount] = useState(0);
    const affiliate_id = 'ff05c8f6-64c2-4ec1-a0d3-5d539f80f677';
    const tenant_id = '550e8400-e29b-41d4-a716-446655440005';
    const [totalUSD, setTotalUSD] = useState(0.0);
    const [totalTHB, setTotalTHB] = useState(0.0);
    const THB_TO_USD = 0.028;
    const [totalRevenueUSD, setTotalRevenueUSD] = useState(0.0);

    const load_affiliate_report = useCallback(
        async ({
            currentPage,
            pageSize,
            affiliate_id,
            tenant_id,
        }: {
            currentPage: number;
            pageSize: number;
            affiliate_id: string;
            tenant_id: string;
        }) => {
            setIsLoading(true);

            try {
                const res: GetAffiliateReportResponse = await getAffiliateReport({
                    page: currentPage,
                    limit: pageSize,
                    affiliate_id: affiliate_id,
                    tenant_id: tenant_id,
                });
                setTotalCount(res.total_count);

                const totals = res.results.reduce(
                    (acc, item) => {
                        const amount = Number(item.revenue_amount);
                        if (item.currency === 'USD') {
                            acc.usd += amount;
                        } else if (item.currency === 'THB') {
                            acc.thb += amount;
                        }
                        return acc;
                    },
                    { usd: 0.0, thb: 0.0 },
                );

                setTotalUSD(totals.usd);
                setTotalTHB(totals.thb);
                const totalInUSD = totals.usd + totals.thb * THB_TO_USD;
                setTotalRevenueUSD(totalInUSD);
                dispatch(setAffiliateReportTable(res.results));
            } catch (e) {
                console.error(e);
            } finally {
                setIsLoading(false);
            }
        },
        [dispatch],
    );

    useEffect(() => {
        load_affiliate_report({ currentPage, pageSize, affiliate_id, tenant_id });
    }, [load_affiliate_report, currentPage, pageSize]);

    const handlePageChange = useCallback(
        (newPage: number, newPageSize: number) => {
            if (newPageSize !== pageSize) {
                setPageSize(newPageSize);
                setCurrentPage(1);
            } else {
                setCurrentPage(newPage);
            }
        },
        [pageSize],
    );
    return (
        <div className="w-full px-8 py-2">
            <div className="mt-4 space-y-4">
                <div className="flex items-center">
                    <h1 className="text-xl font-semibold text-[#222222]">{t('title')}</h1>
                </div>
                <div className="flex items-center gap-3">
                    <WalletBalanceSummary
                        totalUSD={totalUSD}
                        totalTHB={totalTHB}
                        totalRevenueUSD={totalRevenueUSD}
                    />
                </div>

                <div className="mt-4 flex-1">
                    <AffiliateReportTableView
                        currentPage={currentPage}
                        pageSize={pageSize}
                        totalCount={totalCount}
                        isLoading={isLoading}
                        onPageChange={handlePageChange}
                    />
                </div>
            </div>
        </div>
    );
}
