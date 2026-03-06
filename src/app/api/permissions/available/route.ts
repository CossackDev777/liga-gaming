import { NextResponse } from 'next/server';
import { getMockAvailablePermissions } from '@/data/mock/User/permissionTableData';

export async function GET() {
    try {
        const categories = getMockAvailablePermissions();

        const totalPermissions = categories.reduce((total, category) => {
            return (
                total +
                category.features.reduce((featureTotal, feature) => {
                    return featureTotal + feature.actions.length;
                }, 0)
            );
        }, 0);

        const child_tenants = [
            {
                tenant_id: 'tenant-990e8400-e29b-41d4',
                tenant_name: 'Sub Tenant 1',
            },
            {
                tenant_id: 'tenant-660e8400-e29b-41d4',
                tenant_name: 'Sub Tenant 2',
            },
            {
                tenant_id: 'tenant-770e8400-e29b-41d4',
                tenant_name: 'Sub Tenant 3',
            },
            {
                tenant_id: 'tenant-880e8400-e29b-41d4',
                tenant_name: 'Sub Tenant 4',
            },
            {
                tenant_id: 'tenant-990e8400-e29b-41d5',
                tenant_name: 'Sub Tenant 5',
            },
        ];

        const response = {
            categories,
            total_permissions: totalPermissions,
            child_tenants,
            timestamp: Math.floor(Date.now() / 1000),
            request_id: `req-${Math.random().toString(36).slice(2)}`,
        };

        return NextResponse.json(response);
    } catch {
        return NextResponse.json(
            { error: 'Internal server error', error_code: 'INTERNAL_ERROR' },
            { status: 500 },
        );
    }
}
