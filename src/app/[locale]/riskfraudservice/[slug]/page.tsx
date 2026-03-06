'use client';

import { lazy } from 'react';
import { notFound, useParams } from 'next/navigation';

const BlacklistManagementPage = lazy(
    () => import('@/components/Blacklist/blacklistManagement/page'),
);
const KYCManagement = lazy(() => import('@/components/KYCManagement/kycManagement/page'));

const pageMap = {
    blacklistManagement: BlacklistManagementPage,
    kycManagement: KYCManagement,
} as const;

const RiskFraudServiceSlugPage = () => {
    const { slug } = useParams<{ slug: keyof typeof pageMap }>();
    const PageComponent = pageMap[slug];

    if (!PageComponent) {
        notFound();
    }

    return <PageComponent />;
};

export default RiskFraudServiceSlugPage;
