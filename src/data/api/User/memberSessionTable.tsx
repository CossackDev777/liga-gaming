import { USER_API_BASE_URL } from '@/lib/config';

export interface Session {
    session_id: string;
    ip_address: string;
    user_agent: string;
    device_info: {
        browser: string;
        browser_version: string;
        os: string;
        os_version: string;
        device: string;
    };
    location: {
        country: string;
        city: string;
    };
    created_at: number;
    last_activity: number;
    expires_at: number;
    is_mobile: boolean;
    is_suspicious: boolean;
}

export interface FetchMemberSessionsParams {
    userId: string;
    includeExpired?: boolean;
    fromDate?: number;
    toDate?: number;
    limit?: number;
}

export interface SessionsResponse {
    sessions: Session[];
    total_count?: number;
}

export async function fetchMemberSessions(
    params: FetchMemberSessionsParams,
): Promise<SessionsResponse> {
    const { userId, includeExpired = false, fromDate, toDate, limit = 20 } = params;

    const searchParams = new URLSearchParams();
    if (includeExpired) searchParams.set('include_expired', 'true');
    if (fromDate) searchParams.set('from_date', String(fromDate));
    if (toDate) searchParams.set('to_date', String(toDate));
    if (limit) searchParams.set('limit', String(limit));

    console.log(`Fetching sessions for user: ${userId}`);

    const response = await fetch(`${USER_API_BASE_URL}/members/${userId}/sessions?${searchParams}`);

    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    console.log('Received sessions data:', data);

    if (!data.sessions || !Array.isArray(data.sessions)) {
        throw new Error('Invalid response format: sessions not found or not an array');
    }

    return {
        sessions: data.sessions,
        total_count: data.total_count,
    };
}

export async function terminateMemberSession(userId: string, sessionId: string): Promise<void> {
    console.log(`Terminating session ${sessionId} for user ${userId}`);

    const response = await fetch(`${USER_API_BASE_URL}/members/${userId}/sessions/${sessionId}`, {
        method: 'DELETE',
    });

    if (!response.ok) {
        throw new Error(`Failed to terminate session: ${response.status}`);
    }

    await response.json();
    console.log('Terminated session:', sessionId);
}

export async function terminateAllMemberSessions(userId: string): Promise<number> {
    console.log(`Terminating all sessions for user ${userId}`);

    const response = await fetch(`${USER_API_BASE_URL}/members/${userId}/sessions`, {
        method: 'DELETE',
    });

    if (!response.ok) {
        throw new Error(`Failed to terminate all sessions: ${response.status}`);
    }

    const data = await response.json();
    console.log('Terminated all sessions for user:', userId);

    return data.terminatedCount || 0;
}
