import { getMockAuditLogs } from '@/data/mock/Tenant/auditLogs';
import { getMockConfigurationLogs } from '@/data/mock/Tenant/configurationLogs';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest, { params }: { params: { tenantId: string } }) {
    const { tenantId } = await params;
    console.log(tenantId);

    const searchParams = req.nextUrl.searchParams;
    const page = Number(searchParams.get('page')) || 1;
    const page_size = Number(searchParams.get('page_size')) || 10;
    const category = searchParams.get('category');
    const action = searchParams.get('action');
    const search = searchParams.get('search')?.toLowerCase() || '';

    // If category is configuration, use configuration logs
    if (category === 'configuration') {
        const allConfigLogs = getMockConfigurationLogs();

        let filtered = allConfigLogs;

        // Filter by action if provided
        if (action) {
            const actions = action.split(',').map((a) => a.trim());
            filtered = filtered.filter((item) => actions.includes(item.action));
        }

        // Pagination
        const startIndex = (page - 1) * page_size;
        const endIndex = startIndex + page_size;
        const paginatedLogs = filtered.slice(startIndex, endIndex);

        return NextResponse.json(
            {
                results: paginatedLogs,
                page: page,
                page_size: page_size,
                total_count: filtered.length,
                total_pages: Math.ceil(filtered.length / page_size),
            },
            { status: 200 },
        );
    }

    // Default audit logs behavior
    const allAuditLogs = getMockAuditLogs();
    const filtered = allAuditLogs.filter((item) => {
        const matchedSearch = item.operator_name.toLowerCase().includes(search);
        return matchedSearch;
    });

    return NextResponse.json(
        {
            items: filtered,
            page: page,
            page_size: page_size,
            total_count: 234,
            total_pages: 5,
        },
        { status: 200 },
    );
}
