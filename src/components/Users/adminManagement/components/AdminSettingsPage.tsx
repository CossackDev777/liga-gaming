'use client';

import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { Admin } from '@/data/mock/User/adminTableData';
import AdminDetails from './AdminDetails';
import SettingsPageWrapper, {
    SettingsTab,
} from '@/components/Layouts/Settings/SettingsPageWrapper';
import AdminSessionManagement from '@/components/Tables/User/AdminSessionTable';

interface AdminSettingsPageProps {
    admin: Admin;
    onBack: () => void;
    onAdminUpdate?: (adminId: string, updates: Partial<Admin>) => void;
    onAdminDeleted?: (adminId: string) => void;
}

export default function AdminSettingsPage({
    admin: initialAdmin,
    onBack,
    onAdminUpdate,
    onAdminDeleted,
}: AdminSettingsPageProps) {
    const [admin, setAdmin] = useState<Admin>(initialAdmin);

    useEffect(() => {
        setAdmin(initialAdmin);
    }, [initialAdmin]);

    const handleAdminUpdate = async (adminId: string, updates: Partial<Admin>) => {
        try {
            setAdmin((prevAdmin) => ({ ...prevAdmin, ...updates }));

            if (onAdminUpdate) {
                await onAdminUpdate(adminId, updates);
            }
        } catch (err) {
            console.error('Error updating admin:', err);
            setAdmin(initialAdmin);
            toast.error('Failed to update admin');
        }
    };

    const handleAdminDeleted = (adminId: string) => {
        if (onAdminDeleted) {
            onAdminDeleted(adminId);
        }
        onBack();
    };

    const tabs: SettingsTab[] = [
        {
            key: 'adminDetail',
            label: 'Admin Details',
            content: (
                <AdminDetails
                    admin={admin}
                    onAdminUpdate={handleAdminUpdate}
                    onAdminDeleted={handleAdminDeleted}
                />
            ),
        },
        {
            key: 'sessionManagement',
            label: 'Session Management',
            content: (
                <div className="relative mt-4 min-h-[500px] flex-1">
                    <div className="absolute inset-0 overflow-auto">
                        <div className="w-full">
                            {!admin.admin_id ? (
                                <div className="p-8 text-center text-gray-500">
                                    <p>
                                        Unable to load session management: Missing tenant or admin
                                        ID
                                    </p>
                                </div>
                            ) : (
                                <AdminSessionManagement adminId={admin.admin_id} />
                            )}
                        </div>
                    </div>
                </div>
            ),
        },
    ];

    return (
        <SettingsPageWrapper
            tabs={tabs}
            defaultTab="adminDetail"
            onBack={onBack}
            backButtonText="Back to Admin Management"
        />
    );
}
