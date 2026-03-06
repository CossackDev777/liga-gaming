'use client';

import { lazy } from 'react';
import { notFound, useParams } from 'next/navigation';

const BonusManagementPage = lazy(
    () => import('@/components/PromotionAndReward/bonusManagement/page'),
);

const VIPConfigurationPage = lazy(
    () => import('@/components/PromotionAndReward/vipConfiguration/page'),
);

const pageMap = {
    bonusManagement: BonusManagementPage,
    vipConfiguration: VIPConfigurationPage,
} as const;

export default function PromotionsAndRewardsSlugPage() {
    const { slug } = useParams<{ slug: keyof typeof pageMap }>();
    const PageComponent = pageMap[slug];

    if (!PageComponent) {
        notFound();
    }

    return <PageComponent />;
}
