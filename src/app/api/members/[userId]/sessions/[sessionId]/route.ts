// app/api/members/[userId]/sessions/[sessionId]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getMockUsers } from '@/data/mock/User/userTableData';
import { terminateSession } from '@/data/mock/User/memberSession';

// DELETE /api/members/{userId}/sessions/{sessionId}
export async function DELETE(
    req: NextRequest,
    context: { params: Promise<{ userId: string; sessionId: string }> },
) {
    try {
        const { userId, sessionId } = await context.params;

        // Validate user exists
        const users = await getMockUsers();
        const user = users.find((u) => u.user_id === userId);
        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        // Terminate specific session
        const session = terminateSession(userId, sessionId);
        if (!session) {
            return NextResponse.json({ error: 'Session not found' }, { status: 404 });
        }

        const timestamp = Math.floor(Date.now() / 1000);

        return NextResponse.json({
            message: 'Session terminated successfully',
            user_id: userId,
            session_id: sessionId,
            terminated_by: 'admin-123',
            terminated_at: timestamp,
            timestamp,
            request_id: `req-${Math.random().toString(36).slice(2)}`,
        });
    } catch (error) {
        console.error('Error terminating session:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
