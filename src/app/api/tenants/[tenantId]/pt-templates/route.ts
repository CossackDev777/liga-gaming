import { getMockPtTemplates } from '@/data/mock/Tenant/ptTableData';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest, { params }: { params: { tenantId: string } }) {
    const { tenantId } = await params;
    console.log(tenantId);
    const body = await req.json();
    return Response.json({
        template_id: 'template-123',
        name: body.name,
        description: body.description,
        pt_percentage_by_category: body.pt_percentage_by_category,
        created_at: Date.now(),
        updated_at: Date.now(),
    });
}
export async function GET(req: NextRequest, { params }: { params: { tenantId: string } }) {
    const { tenantId } = await params;
    console.log(tenantId);
    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search')?.toLowerCase() || '';
    const page = parseInt(searchParams.get('page') || '1');
    const pageSize = parseInt(searchParams.get('page_size') || '10');
    const sort_by = searchParams.get('sort_by') || 'created_at';
    const sort_dir = searchParams.get('sort_dir') || 'desc';

    const allPtTemplates = getMockPtTemplates();

    const filtered = allPtTemplates.filter((item) => {
        const matchedSearch = item.name.toLowerCase().includes(search);
        return matchedSearch;
    });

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
        templates: paginatedItems,
        total_count: totalCount,
        total_pages: totalPages,
        page,
        page_size: pageSize,
    });
}
