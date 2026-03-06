import { NextRequest, NextResponse } from 'next/server';
import { getMockTenants } from '@/data/mock/Tenant/tenantTableData';

export async function GET(req: NextRequest) {
    const { searchParams } = new URL(req.url);

    const search = searchParams.get('search')?.toLowerCase() || '';
    const page = parseInt(searchParams.get('page') || '1');
    const pageSize = parseInt(searchParams.get('page_size') || '10');
    const status = searchParams.get('status')?.split(',') ?? [];
    const type = searchParams.get('type')?.split(',') ?? [];
    const sort_by = searchParams.get('sort_by') || 'created_at';
    const sort_dir = searchParams.get('sort_dir') || 'desc';

    const allTenants = getMockTenants();

    // Filter
    const filtered = allTenants.filter((item) => {
        const matchedSearch =
            item.name.toLowerCase().includes(search) || item.code.toLowerCase().includes(search);
        const matchedStatus = status.length === 0 || status.includes(item.status.toUpperCase());
        const matchedType = type.length === 0 || type.includes(item.type.toUpperCase());
        return matchedSearch && matchedStatus && matchedType;
    });

    // Sort
    if (sort_by === 'created_at') {
        filtered.sort((a, b) => {
            const aDate = a.created_at;
            const bDate = b.created_at;
            return sort_dir === 'desc' ? bDate - aDate : aDate - bDate;
        });
    }

    // Pagination
    const totalCount = filtered.length;
    const totalPages = Math.ceil(totalCount / pageSize);
    const start = (page - 1) * pageSize;
    const end = start + pageSize;

    const paginatedItems = filtered.slice(start, end);

    return NextResponse.json({
        tenants: paginatedItems,
        total_count: totalCount,
        total_pages: totalPages,
        page,
        page_size: pageSize,
    });
}

export async function POST(req: NextRequest) {
    const body = await req.json();
    const username = body.root_admin_username;
    const password = body.root_admin_password;

    return NextResponse.json({
        id: '880e8400-e29b-41d4-a716-446655450002',
        code: 'WL001',
        name: 'Premium Gaming Partner',
        type: 'whitelabel',
        status: 'active',
        parent_name: 'Liga Gaming',
        pt_template_name: 'Standard Whitelabel Template',
        balance_usd: 0.0,
        created_at: Date.now(),
        updated_at: Date.now(),
        root_admin_credentials: {
            username: username,
            password: password,
        },
    });
}
