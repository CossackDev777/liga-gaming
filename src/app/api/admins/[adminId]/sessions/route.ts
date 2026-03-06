import { NextRequest, NextResponse } from 'next/server';
import { getMockAdminSessions, getMockAdminById } from '@/data/mock/User/adminTableData';

export async function GET(req: NextRequest, { params }: { params: Promise<{ adminId: string }> }) {
    const { adminId } = await params;
    const searchParams = req.nextUrl.searchParams;

    const admin = getMockAdminById(adminId);
    if (!admin) {
        return NextResponse.json(
            { error: 'Admin not found', error_code: 'ADMIN_NOT_FOUND' },
            { status: 404 },
        );
    }

    const includeExpired = searchParams.get('include_expired') === 'true';
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get('limit') || '10', 10)));

    let sessions = getMockAdminSessions(adminId);

    if (!includeExpired) {
        const now = Date.now();
        sessions = sessions.filter((s) => s.expires_at > now);
    }

    sessions = sessions.slice(0, limit);

    return NextResponse.json({
        admin_id: adminId,
        sessions,
        total_sessions: sessions.length,
        timestamp: Math.floor(Date.now() / 1000),
        request_id: `req-${Math.random().toString(36).slice(2)}`,
    });
}
