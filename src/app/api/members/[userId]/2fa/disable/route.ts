import { updateMockUserSettings } from '@/data/api/User/userSettings';
import { NextRequest, NextResponse } from 'next/server';

function validateAuth(req: NextRequest, requestId: string) {
    const authToken = req.headers.get('Authorization');

    if (!authToken || !authToken.startsWith('Bearer ')) {
        return NextResponse.json(
            {
                error: 'UNAUTHORIZED',
                message: 'Invalid or missing authorization token',
                timestamp: Date.now(),
                request_id: requestId,
            },
            { status: 401 },
        );
    }

    return null;
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ userId: string }> }) {
    const { userId } = await params;
    const requestId =
        req.headers.get('X-Request-ID') || `req-${Math.random().toString(36).slice(2)}`;

    // Validate authentication
    const authError = validateAuth(req, requestId);
    if (authError) return authError;

    try {
        // Update user settings to disable 2FA
        updateMockUserSettings(userId, {
            security: { two_factor_enabled: false },
        });

        return NextResponse.json({
            message: 'Two-factor authentication disabled successfully',
            timestamp: Date.now(),
            request_id: requestId,
        });
    } catch {
        return NextResponse.json(
            {
                error: 'INTERNAL_ERROR',
                message: 'Failed to disable 2FA',
                timestamp: Date.now(),
                request_id: requestId,
            },
            { status: 500 },
        );
    }
}
