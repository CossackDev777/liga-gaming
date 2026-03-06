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
    await params;
    const requestId =
        req.headers.get('X-Request-ID') || `req-${Math.random().toString(36).slice(2)}`;

    // Validate authentication
    const authError = validateAuth(req, requestId);
    if (authError) return authError;

    try {
        const body = await req.json();
        const { current_password, new_password, confirm_password } = body;

        // Validate required fields
        if (!current_password || !new_password || !confirm_password) {
            return NextResponse.json(
                {
                    error: 'MISSING_FIELDS',
                    message: 'Current password, new password, and confirm password are required',
                    timestamp: Date.now(),
                    request_id: requestId,
                },
                { status: 400 },
            );
        }

        // Validate password confirmation
        if (new_password !== confirm_password) {
            return NextResponse.json(
                {
                    error: 'PASSWORD_MISMATCH',
                    message: 'New password and confirm password do not match',
                    timestamp: Date.now(),
                    request_id: requestId,
                },
                { status: 400 },
            );
        }

        // Validate password strength
        const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*?&]{8,}$/;
        if (!passwordRegex.test(new_password)) {
            return NextResponse.json(
                {
                    error: 'WEAK_PASSWORD',
                    message:
                        'Password must be at least 8 characters with at least one letter and one number',
                    timestamp: Date.now(),
                    request_id: requestId,
                },
                { status: 400 },
            );
        }

        // Mock password validation
        if (current_password !== 'mockCurrentPassword') {
            return NextResponse.json(
                {
                    error: 'INVALID_CURRENT_PASSWORD',
                    message: 'Current password is incorrect',
                    timestamp: Date.now(),
                    request_id: requestId,
                },
                { status: 400 },
            );
        }
        return NextResponse.json({
            message: 'Password changed successfully',
            timestamp: Date.now(),
            request_id: requestId,
        });
    } catch {
        return NextResponse.json(
            {
                error: 'INTERNAL_ERROR',
                message: 'Failed to change password',
                timestamp: Date.now(),
                request_id: requestId,
            },
            { status: 500 },
        );
    }
}
