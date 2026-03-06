import { NextRequest, NextResponse } from 'next/server';
import { getMockAffiliateReports } from '@/data/mock/Affiliate/report/AffiliateReportTableData';

export async function GET(req: NextRequest) {
    console.log('hello');
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get('page') || '1');
    const pageSize = parseInt(searchParams.get('page_size') || '10');

    const allMockAffiliateReports = getMockAffiliateReports();

    const totalCount = allMockAffiliateReports.length;
    const totalPages = Math.ceil(totalCount / pageSize);
    const start = (page - 1) * pageSize;
    const end = start + pageSize;

    const paginatedItems = allMockAffiliateReports.slice(start, end);

    return NextResponse.json({
        page,
        page_size: pageSize,
        total_count: totalCount,
        total_pages: totalPages,
        results: paginatedItems,
    });
}
