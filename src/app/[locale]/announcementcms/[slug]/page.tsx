'use client';

import AnnouncementManagementPage from '@/components/AnnouncementCms/announcementManagement/page';
import ContentManagementPage from '@/components/AnnouncementCms/contentManagement/page';
import VipSystemConfigurationPage from '@/components/AnnouncementCms/vipSystemConfiguration/page';
import configurationManagement from '@/components/AnnouncementCms/configurationManagement/page';
import websiteHeaderManagement from '@/components/AnnouncementCms/websiteHeaderManagemnt/page';
import SeoConfigurationPage from '@/components/AnnouncementCms/seoConfiguration/page';
import { notFound, useParams } from 'next/navigation';

const pageMap = {
    contentManagement: ContentManagementPage,
    announcementManagement: AnnouncementManagementPage,
    vipSystemConfiguration: VipSystemConfigurationPage,
    configurationManagement: configurationManagement,
    websiteHeaderManagement: websiteHeaderManagement,
    seoConfiguration: SeoConfigurationPage,
} as const;

export default function UsersSlugPage() {
    const { slug } = useParams<{ slug: keyof typeof pageMap }>();
    const PageComponent = pageMap[slug];

    if (!PageComponent) {
        notFound();
    }

    return <PageComponent />;
}
