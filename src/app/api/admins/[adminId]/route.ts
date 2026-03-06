import { NextRequest, NextResponse } from 'next/server';
import {
    getMockAdminById,
    updateMockAdmin,
    deleteMockAdmin,
} from '@/data/mock/User/adminTableData';

interface AdminResponse {
    admin_id: string;
    username: string;
    nickname: string;
    contact: {
        email: string;
        phone: string;
    };
    status: string;
    role: string;
    permission_template: {
        template_id: string;
        template_name: string;
        permissions_count?: number;
    };
    permissions: string[];
    balance: number;
    currency: string;
    whitelist_ips: string[];
    is_ip_whitelist_enabled: boolean;
    is_2fa_enabled: boolean;
    is_password_expired: boolean;
    password_changed_at: number;
    created_at: number;
    created_by: string;
    updated_at: number;
    updated_by: string;
    last_active_at: number;
    last_login_ip: string;
    remarks: string;
    timestamp: number;
    request_id: string;
    active_sessions?: never[];
}

interface UpdateAdminRequest {
    status?: 'ACTIVE' | 'SUSPENDED';
    nickname?: string;
    contact?: {
        email: string;
        phone: string;
    };
    balance?: number;
    currency?: string;
    whitelist_ips?: string[];
    is_ip_whitelist_enabled?: boolean;
    is_2fa_enabled?: boolean;
    remarks?: string;
    permission_template_id?: string;
    permissions?: string[];
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ adminId: string }> }) {
    const { adminId } = await params;
    const searchParams = req.nextUrl.searchParams;

    const includeSessions = searchParams.get('include_sessions') !== 'false'; // default true

    const admin = getMockAdminById(adminId);

    if (!admin) {
        return NextResponse.json(
            { error: 'Admin not found', error_code: 'ADMIN_NOT_FOUND' },
            { status: 404 },
        );
    }

    const response: AdminResponse = {
        admin_id: admin.admin_id,
        username: admin.username,
        nickname: admin.nickname,
        contact: admin.contact,
        status: admin.status,
        role: admin.role,
        permission_template: admin.permission_template,
        permissions: admin.permissions,
        balance: admin.balance,
        currency: admin.currency,
        whitelist_ips: admin.whitelist_ips,
        is_ip_whitelist_enabled: admin.is_ip_whitelist_enabled,
        is_2fa_enabled: admin.is_2fa_enabled,
        is_password_expired: admin.is_password_expired,
        password_changed_at: admin.password_changed_at,
        created_at: admin.created_at,
        created_by: admin.created_by,
        updated_at: admin.updated_at,
        updated_by: admin.updated_by,
        last_active_at: admin.last_active_at,
        last_login_ip: admin.last_login_ip,
        remarks: admin.remarks,
        timestamp: Math.floor(Date.now() / 1000),
        request_id: `req-${Math.random().toString(36).slice(2)}`,
    };

    if (includeSessions) {
        response.active_sessions = [];
    }

    return NextResponse.json(response);
}

export async function PATCH(
    req: NextRequest,
    { params }: { params: Promise<{ adminId: string }> },
) {
    const { adminId } = await params;
    const updates: UpdateAdminRequest = await req.json();

    const existingAdmin = getMockAdminById(adminId);
    if (!existingAdmin) {
        return NextResponse.json(
            { error: 'Admin not found', error_code: 'ADMIN_NOT_FOUND' },
            { status: 404 },
        );
    }

    if (Object.keys(updates).length === 0) {
        return NextResponse.json(
            { error: 'No valid fields provided to update', error_code: 'NO_FIELDS_TO_UPDATE' },
            { status: 422 },
        );
    }

    if (updates.status === 'SUSPENDED' && adminId === 'current-admin') {
        return NextResponse.json(
            { error: 'Cannot suspend your own account', error_code: 'CANNOT_SUSPEND_SELF' },
            { status: 409 },
        );
    }

    try {
        const updated = updateMockAdmin(adminId, updates);

        if (!updated) {
            return NextResponse.json(
                { error: 'Admin not found', error_code: 'ADMIN_NOT_FOUND' },
                { status: 404 },
            );
        }

        return NextResponse.json({
            success: true,
            message: 'Admin account updated successfully',
            admin_id: adminId,
            timestamp: Math.floor(Date.now() / 1000),
            request_id: `req-${Math.random().toString(36).slice(2)}`,
        });
    } catch {
        return NextResponse.json(
            { error: 'Internal server error', error_code: 'INTERNAL_ERROR' },
            { status: 500 },
        );
    }
}

export async function DELETE(
    req: NextRequest,
    { params }: { params: Promise<{ adminId: string }> },
) {
    const { adminId } = await params;

    const admin = getMockAdminById(adminId);
    if (!admin) {
        return NextResponse.json(
            { error: 'Admin not found', error_code: 'ADMIN_NOT_FOUND' },
            { status: 404 },
        );
    }

    const success = deleteMockAdmin(adminId);

    if (!success) {
        return NextResponse.json(
            { error: 'Failed to delete admin', error_code: 'INTERNAL_ERROR' },
            { status: 500 },
        );
    }

    return NextResponse.json({
        success: true,
        message: `Admin "${admin.username}" deleted successfully`,
        admin_id: adminId,
        timestamp: Math.floor(Date.now() / 1000),
        request_id: `req-${Math.random().toString(36).slice(2)}`,
    });
}
