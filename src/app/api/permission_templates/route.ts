import { NextRequest, NextResponse } from 'next/server';
import { getMockPermissionTemplates } from '@/data/mock/User/adminTableData';

export async function GET(req: NextRequest, { params }: { params: Promise<{ tenantId: string }> }) {
    await params;
    const templates = getMockPermissionTemplates();

    return NextResponse.json({
        items: templates,
        total_count: templates.length,
        timestamp: Math.floor(Date.now() / 1000),
        request_id: `req-${Math.random().toString(36).slice(2)}`,
    });
}
