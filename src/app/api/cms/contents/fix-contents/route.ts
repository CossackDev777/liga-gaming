import { NextRequest, NextResponse } from 'next/server';
import { getMockFixContents } from '@/data/mock/cms/contents/fixcontentTableData';
import { fixContentType } from '@/types/announcementCmsTypes';

export async function GET(req: NextRequest) {
    const { searchParams } = new URL(req.url);

    const search = (searchParams.get('search') || '').toLowerCase();
    const page = parseInt(searchParams.get('page') || '1');
    const pageSize = parseInt(searchParams.get('page_size') || '10');

    const sort_by = searchParams.get('sort_by') || 'updated_at';
    const sort_dir = searchParams.get('sort_dir') || 'desc';

    const allContents = getMockFixContents();

    const filtered = allContents.filter((item) => {
        const matchPage = item.page.toLowerCase().includes(search);
        const matchTitleEng = item.title_eng.toLowerCase().includes(search);
        const matchTitleTh = item.title_th.toLowerCase().includes(search);

        return matchPage || matchTitleEng || matchTitleTh;
    });

    const sorted = [...filtered];

    if (sort_by === 'updated_at') {
        sorted.sort((a: fixContentType, b: fixContentType) => {
            const dateA = new Date(a.updated_at).getTime();
            const dateB = new Date(b.updated_at).getTime();

            return sort_dir === 'desc' ? dateB - dateA : dateA - dateB;
        });
    }

    if (sort_by === 'page') {
        sorted.sort((a, b) => {
            const aVal = a.page.toLowerCase();
            const bVal = b.page.toLowerCase();
            return sort_dir === 'desc' ? bVal.localeCompare(aVal) : aVal.localeCompare(bVal);
        });
    }

    const totalCount = sorted.length;
    const totalPages = Math.ceil(totalCount / pageSize);

    const start = (page - 1) * pageSize;
    const end = start + pageSize;

    const paginatedItems = sorted.slice(start, end);

    return NextResponse.json({
        contents: paginatedItems,
        total_count: totalCount,
        total_pages: totalPages,
        page,
        page_size: pageSize,
        timestamp: Date.now(),
        request_id: req.headers.get('x-request-id') || 'N/A',
    });
}

export async function POST(req: NextRequest) {
    const body = await req.json();
    return NextResponse.json({
        ...body,
        id: 'cfc-' + crypto.randomUUID().split('-')[0],
        created_at: Date.now(),
        updated_at: Date.now(),
        message: 'Fix-Content created successfully',
    });
}
