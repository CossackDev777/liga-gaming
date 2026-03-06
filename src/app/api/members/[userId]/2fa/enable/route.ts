import { NextRequest, NextResponse } from 'next/server';

interface TwoFactorSetupResponse {
    setup_token: string;
    backup_codes: string[];
    timestamp: number;
    request_id: string;
    secret?: string;
    qr_code?: string;
}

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
        const { method } = body;

        if (!method || !['email', 'sms', 'app'].includes(method)) {
            return NextResponse.json(
                {
                    error: 'INVALID_METHOD',
                    message: 'Valid 2FA method is required (email, sms, or app)',
                    timestamp: Date.now(),
                    request_id: requestId,
                },
                { status: 400 },
            );
        }

        // Mock response based on method
        const response: TwoFactorSetupResponse = {
            setup_token: `setup-${Math.random().toString(36).slice(2)}`,
            backup_codes: Array.from({ length: 8 }, () =>
                Math.random().toString(36).slice(2, 8).toUpperCase(),
            ),
            timestamp: Date.now(),
            request_id: requestId,
        };

        if (method === 'app') {
            response.secret = 'JBSWY3DPEHPK3PXP';
            response.qr_code = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=otpauth://totp/YourApp:${userId}?secret=JBSWY3DPEHPK3PXP&issuer=YourApp`;
        }

        return NextResponse.json(response);
    } catch {
        return NextResponse.json(
            {
                error: 'INTERNAL_ERROR',
                message: 'Failed to enable 2FA',
                timestamp: Date.now(),
                request_id: requestId,
            },
            { status: 500 },
        );
    }
}
