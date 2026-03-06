import {
    createMockAdmin,
    CreateMockAdminData,
    getMockAdmins,
} from '@/data/mock/User/adminTableData';
import { NextRequest, NextResponse } from 'next/server';

interface AdminListItem {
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
    whitelist_ips: string[];
    is_ip_whitelist_enabled: boolean;
    is_2fa_enabled: boolean;
    remarks: string;
    created_at: number;
    created_by: string;
    last_active_at: number;
    last_login_ip: string;
    active_sessions: number;
    balance?: number;
    currency?: string;
}

interface CreateAdminRequest {
    username: string;
    nickname: string;
    password: string;
    confirm_password: string;
    contact: {
        email?: string;
        phone?: string;
    };
    currency: string;
    permission_template_id: string;
    whitelist_ips?: string[];
    is_ip_whitelist_enabled?: boolean;
    require_2fa?: boolean;
    remarks?: string;
}

type SortableField = 'username' | 'nickname' | 'last_active_at' | 'created_at';

export async function GET(req: NextRequest) {
    const searchParams = req.nextUrl.searchParams;

    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
    const pageSize = Math.min(50, Math.max(1, parseInt(searchParams.get('page_size') || '20', 10)));
    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || undefined;
    const templateId = searchParams.get('permission_template_id') || undefined;
    const createdFrom = searchParams.get('created_from')
        ? parseInt(searchParams.get('created_from')!)
        : undefined;
    const createdTo = searchParams.get('created_to')
        ? parseInt(searchParams.get('created_to')!)
        : undefined;
    const lastActiveFrom = searchParams.get('last_active_from')
        ? parseInt(searchParams.get('last_active_from')!)
        : undefined;
    const sortBy = (searchParams.get('sort_by') || 'created_at') as SortableField;
    const sortOrder = searchParams.get('sort_order') === 'asc' ? 'asc' : 'desc';
    const includeBalance = searchParams.get('include_balance') !== 'false'; // default true

    let admins = getMockAdmins();

    if (search.length >= 2) {
        admins = admins.filter(
            (a) =>
                a.username.toLowerCase().includes(search.toLowerCase()) ||
                a.nickname.toLowerCase().includes(search.toLowerCase()),
        );
    }

    if (status && ['ACTIVE', 'SUSPENDED', 'DELETED'].includes(status)) {
        admins = admins.filter((a) => a.status === status);
    }

    if (templateId) {
        admins = admins.filter((a) => a.permission_template.template_id === templateId);
    }

    if (createdFrom) {
        admins = admins.filter((a) => a.created_at >= createdFrom);
    }
    if (createdTo) {
        admins = admins.filter((a) => a.created_at <= createdTo);
    }
    if (lastActiveFrom) {
        admins = admins.filter((a) => a.last_active_at >= lastActiveFrom);
    }

    admins.sort((a, b) => {
        let aVal: string | number;
        let bVal: string | number;

        switch (sortBy) {
            case 'username':
                aVal = a.username;
                bVal = b.username;
                break;
            case 'nickname':
                aVal = a.nickname;
                bVal = b.nickname;
                break;
            case 'last_active_at':
                aVal = a.last_active_at;
                bVal = b.last_active_at;
                break;
            case 'created_at':
            default:
                aVal = a.created_at;
                bVal = b.created_at;
                break;
        }

        if (sortOrder === 'asc') {
            return aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
        } else {
            return aVal > bVal ? -1 : aVal < bVal ? 1 : 0;
        }
    });

    const total = admins.length;
    const paginated = admins.slice((page - 1) * pageSize, page * pageSize);

    const items: AdminListItem[] = paginated.map((admin) => {
        const item: AdminListItem = {
            admin_id: admin.admin_id,
            username: admin.username,
            nickname: admin.nickname,
            contact: admin.contact,
            status: admin.status,
            role: admin.role,
            permission_template: admin.permission_template,
            permissions: admin.permissions,
            whitelist_ips: admin.whitelist_ips,
            is_ip_whitelist_enabled: admin.is_ip_whitelist_enabled,
            is_2fa_enabled: admin.is_2fa_enabled,
            remarks: admin.remarks,
            created_at: admin.created_at,
            created_by: admin.created_by,
            last_active_at: admin.last_active_at,
            last_login_ip: admin.last_login_ip,
            active_sessions: admin.active_sessions,
        };

        if (includeBalance) {
            item.balance = admin.balance;
            item.currency = admin.currency;
        }

        return item;
    });

    return NextResponse.json({
        items,
        page,
        page_size: pageSize,
        total_count: total,
        total_pages: Math.ceil(total / pageSize),
        timestamp: Math.floor(Date.now() / 1000), // UNIX timestamp as per docs
        request_id: `req-${Math.random().toString(36).slice(2)}`,
    });
}

export async function POST(req: NextRequest) {
    const body: CreateAdminRequest = await req.json();

    const requiredFields: (keyof CreateAdminRequest)[] = [
        'username',
        'nickname',
        'password',
        'confirm_password',
        'contact',
        'currency',
        'permission_template_id',
    ];
    for (const field of requiredFields) {
        if (!body[field]) {
            return NextResponse.json(
                { error: `Missing required field: ${field}` },
                { status: 400 },
            );
        }
    }

    if (!body.contact.email && !body.contact.phone) {
        return NextResponse.json(
            {
                error: 'At least one contact method (email or phone) must be provided',
                error_code: 'NO_CONTACT_METHOD',
            },
            { status: 400 },
        );
    }

    if (body.password !== body.confirm_password) {
        return NextResponse.json(
            {
                error: 'Password and confirm_password do not match',
                error_code: 'PASSWORD_MISMATCH',
            },
            { status: 400 },
        );
    }

    const existingAdmins = getMockAdmins();
    if (existingAdmins.some((a) => a.username === body.username)) {
        return NextResponse.json(
            { error: 'Username already exists', error_code: 'USERNAME_EXISTS' },
            { status: 409 },
        );
    }

    try {
        createMockAdmin(body as CreateMockAdminData);

        return NextResponse.json({
            message: 'Admin account created successfully',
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
