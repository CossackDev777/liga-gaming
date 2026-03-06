import { getMockUserSettings } from '@/data/api/User/userSettings';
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

export async function GET(req: NextRequest, { params }: { params: Promise<{ userId: string }> }) {
    const { userId } = await params;
    const requestId =
        req.headers.get('X-Request-ID') || `req-${Math.random().toString(36).slice(2)}`;

    // Validate authentication
    const authError = validateAuth(req, requestId);
    if (authError) return authError;

    try {
        const settings = getMockUserSettings(userId);

        return NextResponse.json({
            ...settings,
            timestamp: Date.now(),
            request_id: requestId,
        });
    } catch {
        return NextResponse.json(
            {
                error: 'SETTINGS_NOT_FOUND',
                message: 'User settings not found',
                timestamp: Date.now(),
                request_id: requestId,
            },
            { status: 404 },
        );
    }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ userId: string }> }) {
    await params; // Use params without destructuring to avoid unused variable warnings
    const requestId =
        req.headers.get('X-Request-ID') || `req-${Math.random().toString(36).slice(2)}`;

    // Validate authentication
    const authError = validateAuth(req, requestId);
    if (authError) return authError;

    try {
        const body = await req.json();

        // Basic validation
        if (!body || Object.keys(body).length === 0) {
            return NextResponse.json(
                {
                    error: 'INVALID_INPUT',
                    message: 'No fields provided for update',
                    timestamp: Date.now(),
                    request_id: requestId,
                },
                { status: 400 },
            );
        }

        // Validate specific fields
        const validationErrors = [];

        // Email validation
        if (body.email !== undefined) {
            if (typeof body.email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)) {
                validationErrors.push('Invalid email format');
            }
        }

        // Phone validation
        if (body.phone !== undefined) {
            if (typeof body.phone !== 'string' || !/^\+[1-9]\d{1,14}$/.test(body.phone)) {
                validationErrors.push('Invalid phone format (must be E.164 format)');
            }
        }

        // Username validation
        if (body.username !== undefined) {
            if (typeof body.username !== 'string' || !/^[a-zA-Z0-9_]{3,20}$/.test(body.username)) {
                validationErrors.push(
                    'Username must be 3-20 characters, alphanumeric and underscore only',
                );
            }
        }

        // Timezone validation
        if (body.timezone !== undefined) {
            if (typeof body.timezone !== 'string' || body.timezone.length === 0) {
                validationErrors.push('Timezone is required');
            }
        }

        // Language validation
        if (body.language !== undefined) {
            const validLanguages = ['en', 'es', 'fr', 'de', 'it', 'pt', 'ja', 'ko', 'zh'];
            if (!validLanguages.includes(body.language)) {
                validationErrors.push('Invalid language code');
            }
        }

        // Currency validation
        if (body.currency !== undefined) {
            const validCurrencies = ['USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD'];
            if (!validCurrencies.includes(body.currency)) {
                validationErrors.push('Invalid currency code');
            }
        }

        // Nested object validation
        if (body.preferences) {
            if (
                body.preferences.theme &&
                !['light', 'dark', 'system'].includes(body.preferences.theme)
            ) {
                validationErrors.push('Theme must be light, dark, or system');
            }
            if (
                body.preferences.dashboard_layout &&
                !['default', 'compact', 'detailed'].includes(body.preferences.dashboard_layout)
            ) {
                validationErrors.push('Dashboard layout must be default, compact, or detailed');
            }
        }

        if (body.privacy) {
            if (
                body.privacy.profile_visibility &&
                !['public', 'private', 'restricted'].includes(body.privacy.profile_visibility)
            ) {
                validationErrors.push('Profile visibility must be public, private, or restricted');
            }
        }

        if (body.security) {
            if (body.security.session_timeout !== undefined) {
                if (
                    typeof body.security.session_timeout !== 'number' ||
                    body.security.session_timeout < 5 ||
                    body.security.session_timeout > 1440
                ) {
                    validationErrors.push('Session timeout must be between 5 and 1440 minutes');
                }
            }
            if (body.security.allowed_ips && !Array.isArray(body.security.allowed_ips)) {
                validationErrors.push('Allowed IPs must be an array');
            }
        }

        if (validationErrors.length > 0) {
            return NextResponse.json(
                {
                    error: 'VALIDATION_ERROR',
                    message: 'Validation failed',
                    details: validationErrors,
                    timestamp: Date.now(),
                    request_id: requestId,
                },
                { status: 400 },
            );
        }

        // Update settings
        const updatedFields = Object.keys(body);

        return NextResponse.json({
            message: 'User settings updated successfully',
            updated_fields: updatedFields,
            timestamp: Date.now(),
            request_id: requestId,
        });
    } catch {
        return NextResponse.json(
            {
                error: 'INTERNAL_ERROR',
                message: 'Failed to update user settings',
                timestamp: Date.now(),
                request_id: requestId,
            },
            { status: 500 },
        );
    }
}
