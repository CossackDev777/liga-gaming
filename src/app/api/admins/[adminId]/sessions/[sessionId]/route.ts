import { NextRequest, NextResponse } from 'next/server';
import { terminateAdminSession, getMockAdminById } from '@/data/mock/User/adminTableData';

export async function DELETE(
    req: NextRequest,
    { params }: { params: Promise<{ adminId: string; sessionId: string }> },
) {
    const { adminId, sessionId } = await params;

    const admin = getMockAdminById(adminId);
    if (!admin) {
        return NextResponse.json(
            { error: 'Admin not found', error_code: 'ADMIN_NOT_FOUND' },
            { status: 404 },
        );
    }

    const success = terminateAdminSession(adminId, sessionId);

    if (!success) {
        return NextResponse.json(
            { error: 'Session not found or already terminated', error_code: 'SESSION_NOT_FOUND' },
            { status: 404 },
        );
    }

    return NextResponse.json({
        message: 'Session terminated successfully',
        admin_id: adminId,
        session_id: sessionId,
        timestamp: Math.floor(Date.now() / 1000),
        request_id: `req-${Math.random().toString(36).slice(2)}`,
    });
}
