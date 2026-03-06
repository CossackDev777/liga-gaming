'use client';

import React from 'react';
import { User } from '@/data/mock/User/userTableData';
import UserDetails from './UserDetails';
import SettingsPageWrapper, {
    SettingsTab,
} from '@/components/Layouts/Settings/SettingsPageWrapper';
import UserSessionManagement from '@/components/Tables/User/MemberSessionTable';

interface UserSettingsPageProps {
    user: User;
    onBack: () => void;
    onUserUpdate?: (userId: string, updates: Partial<User>) => void;
    onUserDeleted?: (userId: string) => void;
}

export default function UserSettingsPage({
    user,
    onBack,
    onUserUpdate,
    onUserDeleted,
}: UserSettingsPageProps) {
    const tabs: SettingsTab[] = [
        {
            key: 'userDetail',
            label: 'User Detail',
            content: (
                <UserDetails
                    user={user}
                    onUserUpdate={onUserUpdate}
                    onBack={onBack}
                    onUserDeleted={onUserDeleted}
                />
            ),
        },
        {
            key: 'sessionManagement',
            label: 'Member Session Management',
            content: <UserSessionManagement userId={user.user_id} />,
        },
    ];

    return (
        <SettingsPageWrapper
            tabs={tabs}
            defaultTab="userDetail"
            onBack={onBack}
            backButtonText="Back to User Management"
        />
    );
}
