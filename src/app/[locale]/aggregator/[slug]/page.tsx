'use client';

import dynamic from 'next/dynamic';
import { notFound, useParams } from 'next/navigation';

const SportsAndLiveCasinoConfiguration = dynamic(
    () => import('@/components/Aggregator/sportsAndLiveCasinoConfiguration/page'),
    { loading: () => <div>Loading...</div> },
);
const GameConfigurationManagement = dynamic(
    () => import('@/components/Aggregator/gameConfigurationManagement/page'),
    { loading: () => <div>Loading...</div> },
);
const GameProviderConfiguration = dynamic(
    () => import('@/components/Aggregator/gameProviderConfiguration/page'),
    { loading: () => <div>Loading...</div> },
);

const pageMap = {
    sportsAndLiveCasinoConfiguration: SportsAndLiveCasinoConfiguration,
    gameConfigurationManagement: GameConfigurationManagement,
    gameProviderConfiguration: GameProviderConfiguration,
} as const;

export default function AggregatorSlugPage() {
    const { slug } = useParams<{ slug: keyof typeof pageMap }>();
    const PageComponent = pageMap[slug];

    if (!PageComponent) {
        notFound();
    }

    return <PageComponent />;
}
