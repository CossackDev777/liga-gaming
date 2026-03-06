import { NextRequest, NextResponse } from 'next/server';
import { getMockVipSystems } from '@/data/mock/cms/vipSystems/vipSystemTableData';

export async function GET(req: NextRequest) {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search') || '';
    const page = parseInt(searchParams.get('page') || '1');
    const pageSize = parseInt(searchParams.get('page_size') || '10');
    const sort_by = searchParams.get('sort_by') || 'created_at';
    const sort_dir = searchParams.get('sort_dir') || 'desc';

    const allVipSystems = getMockVipSystems();

    const filtered = allVipSystems.filter((item) => {
        const matchedSearch = item.page_name.toLowerCase().includes(search);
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
        page,
        page_size: pageSize,
        total_count: totalCount,
        total_pages: totalPages,
        results: paginatedItems,
    });
}
export async function POST(req: NextRequest) {
    const body = await req.json();
    return NextResponse.json({
        vip_config_id: 'vip-' + crypto.randomUUID().split('-')[0],
        tenant_id: body.tenant_id,
        page_name: body.page_name,
        vip_tier: body.vip_tier,
        page_id: body.page_id,
        meta_title: body.meta_title,
        meta_description: body.meta_description,
        status: body.status,
        created_by: body.create_by,
        updated_by: 'Joseph',
        created_at: Date.now(),
        updated_at: Date.now(),
    });
}
