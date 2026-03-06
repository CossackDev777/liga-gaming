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
        const body = await req.json();
        const { setup_token, verification_code } = body;

        if (!setup_token || !verification_code) {
            return NextResponse.json(
                {
                    error: 'MISSING_FIELDS',
                    message: 'Setup token and verification code are required',
                    timestamp: Date.now(),
                    request_id: requestId,
                },
                { status: 400 },
            );
        }

        // Validate setup token format
        if (!setup_token.startsWith('setup-')) {
            return NextResponse.json(
                {
                    error: 'INVALID_SETUP_TOKEN',
                    message: 'Invalid setup token format',
                    timestamp: Date.now(),
                    request_id: requestId,
                },
                { status: 400 },
            );
        }

        // Validate verification code format
        if (!/^\d{6}$/.test(verification_code)) {
            return NextResponse.json(
                {
                    error: 'INVALID_CODE_FORMAT',
                    message: 'Verification code must be 6 digits',
                    timestamp: Date.now(),
                    request_id: requestId,
                },
                { status: 400 },
            );
        }

        // Mock verification - accept '123456' as valid code
        if (verification_code !== '123456') {
            return NextResponse.json(
                {
                    error: 'INVALID_CODE',
                    message: 'Invalid verification code',
                    timestamp: Date.now(),
                    request_id: requestId,
                },
                { status: 400 },
            );
        }

        // Update user settings to enable 2FA
        updateMockUserSettings(userId, {
            security: { two_factor_enabled: true },
        });

        return NextResponse.json({
            message: 'Two-factor authentication enabled successfully',
            backup_codes: Array.from({ length: 8 }, () =>
                Math.random().toString(36).slice(2, 8).toUpperCase(),
            ),
            timestamp: Date.now(),
            request_id: requestId,
        });
    } catch {
        return NextResponse.json(
            {
                error: 'INTERNAL_ERROR',
                message: 'Failed to verify 2FA',
                timestamp: Date.now(),
                request_id: requestId,
            },
            { status: 500 },
        );
    }
}
