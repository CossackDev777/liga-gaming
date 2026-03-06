'use client';

import { lazy } from 'react';
import { notFound, useParams } from 'next/navigation';

const AdminManagementPage = lazy(() => import('@/components/Users/adminManagement/page'));
const UserSettingsPage = lazy(() => import('@/components/Users/settings/page'));
const NotificationTemplateManagement = lazy(
    () => import('@/components/Users/notificationTemplateManagement/page'),
);
const UserManagementPage = lazy(() => import('@/components/Users/userManagement/page'));
const PermissionConfigurationPage = lazy(
    () => import('@/components/Users/permissionManagement/page'),
);
const RoleTemplateManagementPage = lazy(
    () => import('@/components/Users/roleTemplateManagement/page'),
);
const PermissionTemplate = lazy(() => import('@/components/Users/permissionTemplate/page'));

const pageMap = {
    userManagement: UserManagementPage,
    adminManagement: AdminManagementPage,
    userSettings: UserSettingsPage,
    notificationTemplateManagement: NotificationTemplateManagement,
    permissionConfiguration: PermissionConfigurationPage,
    roleTemplateManagement: RoleTemplateManagementPage,
    permissionTemplate: PermissionTemplate,
} as const;

export default function UsersSlugPage() {
    const { slug } = useParams<{ slug: keyof typeof pageMap }>();
    const PageComponent = pageMap[slug];

    if (!PageComponent) {
        notFound();
    }

    return <PageComponent />;
}
