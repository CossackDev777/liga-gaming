'use client';

import { lazy } from 'react';
import { notFound, useParams } from 'next/navigation';

const DomainManagementPage = lazy(() => import('@/components/Tenants/domainManagement/page'));
const CloudflareManagementPage = lazy(
  () => import('@/components/Tenants/cloudflareManagement/page'),
);
const TenantManagementPage = lazy(() => import('@/components/Tenants/tenantManagement/page'));
const PtManagementPage = lazy(() => import('@/components/Tenants/ptConfiguration/page'));
const ThemeManagementPage = lazy(() => import('@/components/Tenants/themeManagement/page'));
const AgentManagementPage = lazy(() => import('@/components/Tenants/agentManagement/page'));
const AuditLogsPage = lazy(() => import('@/components/Tenants/auditLogs/page'));
const SettingsPage = lazy(() => import('@/components/Tenants/settings/page'));

const pageMap = {
  domainManagement: DomainManagementPage,
  cloudflareManagement: CloudflareManagementPage,
  tenantManagement: TenantManagementPage,
  ptConfiguration: PtManagementPage,
  themeManagement: ThemeManagementPage,
  agentManagement: AgentManagementPage,
  auditLogs: AuditLogsPage,
  settings: SettingsPage,
} as const;

export default function UsersSlugPage() {
  const { slug } = useParams<{ slug: keyof typeof pageMap }>();
  const PageComponent = pageMap[slug];

  if (!PageComponent) {
    notFound();
  }

  return <PageComponent />;
}
