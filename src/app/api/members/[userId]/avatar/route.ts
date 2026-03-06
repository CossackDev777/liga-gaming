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

    return null; // No error
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ userId: string }> }) {
    const { userId } = await params;
    const requestId =
        req.headers.get('X-Request-ID') || `req-${Math.random().toString(36).slice(2)}`;

    // Validate authentication
    const authError = validateAuth(req, requestId);
    if (authError) return authError;

    try {
        const formData = await req.formData();
        const file = formData.get('avatar') as File;

        if (!file) {
            return NextResponse.json(
                {
                    error: 'NO_FILE',
                    message: 'No avatar file provided',
                    timestamp: Date.now(),
                    request_id: requestId,
                },
                { status: 400 },
            );
        }

        // Validate file type
        const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
        if (!allowedTypes.includes(file.type)) {
            return NextResponse.json(
                {
                    error: 'INVALID_FILE_TYPE',
                    message: 'Only JPEG, PNG, GIF, and WebP images are allowed',
                    timestamp: Date.now(),
                    request_id: requestId,
                },
                { status: 400 },
            );
        }

        // Validate file size (5MB limit)
        const maxSize = 5 * 1024 * 1024;
        if (file.size > maxSize) {
            return NextResponse.json(
                {
                    error: 'FILE_TOO_LARGE',
                    message: 'File size must be less than 5MB',
                    timestamp: Date.now(),
                    request_id: requestId,
                },
                { status: 400 },
            );
        }

        // Mock file upload - generate a fake URL
        const avatarUrl = `https://api.dicebear.com/7.x/avataaars/svg?seed=${userId}-${Date.now()}`;

        // Update user settings with new avatar
        updateMockUserSettings(userId, {
            avatar_url: avatarUrl,
        });

        return NextResponse.json({
            avatar_url: avatarUrl,
            message: 'Avatar uploaded successfully',
            timestamp: Date.now(),
            request_id: requestId,
        });
    } catch {
        return NextResponse.json(
            {
                error: 'INTERNAL_ERROR',
                message: 'Failed to upload avatar',
                timestamp: Date.now(),
                request_id: requestId,
            },
            { status: 500 },
        );
    }
}

export async function DELETE(
    req: NextRequest,
    { params }: { params: Promise<{ userId: string }> },
) {
    const { userId } = await params;
    const requestId =
        req.headers.get('X-Request-ID') || `req-${Math.random().toString(36).slice(2)}`;

    // Validate authentication
    const authError = validateAuth(req, requestId);
    if (authError) return authError;

    try {
        updateMockUserSettings(userId, {
            avatar_url: undefined,
        });

        return NextResponse.json({
            message: 'Avatar deleted successfully',
            timestamp: Date.now(),
            request_id: requestId,
        });
    } catch {
        return NextResponse.json(
            {
                error: 'INTERNAL_ERROR',
                message: 'Failed to delete avatar',
                timestamp: Date.now(),
                request_id: requestId,
            },
            { status: 500 },
        );
    }
}
