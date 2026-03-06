// app/api/members/[userId]/sessions/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getMockUsers } from '@/data/mock/User/userTableData';
import { getMockSessions, terminateAllSessions } from '@/data/mock/User/memberSession';

// GET /api/members/{userId}/sessions
export async function GET(req: NextRequest, context: { params: Promise<{ userId: string }> }) {
    try {
        const { userId } = await context.params;

        // Validate user exists
        const users = await getMockUsers();
        const user = users.find((u) => u.user_id === userId);
        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        // Parse query parameters
        const { searchParams } = new URL(req.url);
        const includeExpired = searchParams.get('include_expired') === 'true';
        const fromDate = Number(searchParams.get('from_date')) || 0;
        const toDate = Number(searchParams.get('to_date')) || Infinity;
        const limit = Math.min(Number(searchParams.get('limit')) || 20, 100);

        // Get sessions
        let sessions = getMockSessions(userId);

        // Filter sessions
        const now = Math.floor(Date.now() / 1000);
        sessions = sessions.filter((s) => {
            const expired = s.expires_at < now;
            if (!includeExpired && expired) return false;
            return s.created_at >= fromDate && s.created_at <= toDate;
        });

        // Sort by last activity (most recent first)
        sessions.sort((a, b) => b.last_activity - a.last_activity);

        // Limit results
        const limitedSessions = sessions.slice(0, limit);

        return NextResponse.json({
            user_id: userId,
            sessions: limitedSessions,
            total_sessions: sessions.length,
            timestamp: now,
            request_id: `req-${Math.random().toString(36).slice(2)}`,
        });
    } catch (error) {
        console.error('Error fetching member sessions:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

// DELETE /api/members/{userId}/sessions
export async function DELETE(req: NextRequest, context: { params: Promise<{ userId: string }> }) {
    try {
        const { userId } = await context.params;

        // Validate user exists
        const users = await getMockUsers();
        const user = users.find((u) => u.user_id === userId);
        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        // Terminate all sessions
        const terminated = terminateAllSessions(userId);
        const timestamp = Math.floor(Date.now() / 1000);

        return NextResponse.json({
            message: 'All sessions terminated successfully',
            user_id: userId,
            sessions_terminated: terminated,
            terminated_by: 'admin-123',
            terminated_at: timestamp,
            timestamp,
            request_id: `req-${Math.random().toString(36).slice(2)}`,
        });
    } catch (error) {
        console.error('Error terminating all sessions:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
