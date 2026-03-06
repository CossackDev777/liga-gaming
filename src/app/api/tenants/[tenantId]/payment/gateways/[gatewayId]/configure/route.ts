import {
    getMockGatewayConfigs,
    configureMockGateway,
    getGatewayRequirements,
    mockTenantCurrencies,
    CurrencyLimit,
} from '@/data/mock/Payment/gatewayConfigData';
import { NextRequest, NextResponse } from 'next/server';

interface ConfigureGatewayRequest {
    is_enabled: boolean;
    credentials?: Record<string, string>;
    limits: CurrencyLimit[];
    display_order?: number;
    selected_options?: string[];
}

export async function PUT(
    req: NextRequest,
    { params }: { params: Promise<{ tenantId: string; gatewayId: string }> },
) {
    const { tenantId, gatewayId } = await params;

    try {
        const body: ConfigureGatewayRequest = await req.json();

        // Check if gateway exists and get current configuration
        const allGatewayConfigs = getMockGatewayConfigs(tenantId);
        const gatewayConfig = allGatewayConfigs.find((g) => g.gateway_id === gatewayId);

        if (!gatewayConfig) {
            return NextResponse.json(
                { error: 'Gateway not found', error_code: 'GATEWAY_NOT_FOUND' },
                { status: 404 },
            );
        }

        const isExistingConfig = gatewayConfig.tenant_config !== null;

        // Validate required fields based on API documentation
        if (typeof body.is_enabled !== 'boolean') {
            return NextResponse.json(
                {
                    error: 'is_enabled is required and must be boolean',
                    error_code: 'MISSING_REQUIRED_FIELD',
                },
                { status: 400 },
            );
        }

        // Credentials validation - required for new configs, optional for existing configs
        if (!isExistingConfig) {
            // New configuration - credentials are required
            if (!body.credentials || typeof body.credentials !== 'object') {
                return NextResponse.json(
                    {
                        error: 'credentials is required and must be an object',
                        error_code: 'MISSING_REQUIRED_FIELD',
                    },
                    { status: 400 },
                );
            }

            if (Object.keys(body.credentials).length === 0) {
                return NextResponse.json(
                    {
                        error: 'Credentials are required for new configurations',
                        error_code: 'MISSING_REQUIRED_FIELD',
                    },
                    { status: 400 },
                );
            }
        } else {
            // Existing configuration - credentials are optional
            if (body.credentials && typeof body.credentials !== 'object') {
                return NextResponse.json(
                    {
                        error: 'credentials must be an object if provided',
                        error_code: 'INVALID_CREDENTIALS',
                    },
                    { status: 400 },
                );
            }
        }

        // Validate credential format if credentials are provided
        if (body.credentials && Object.keys(body.credentials).length > 0) {
            for (const [field, value] of Object.entries(body.credentials)) {
                if (typeof value !== 'string' || value.trim().length === 0) {
                    return NextResponse.json(
                        {
                            error: `Invalid credential format for field: ${field}`,
                            error_code: 'INVALID_CREDENTIALS',
                        },
                        { status: 400 },
                    );
                }
            }
        }

        // Validate limits array - REQUIRED
        if (!body.limits || !Array.isArray(body.limits)) {
            return NextResponse.json(
                {
                    error: 'limits is required and must be an array',
                    error_code: 'MISSING_REQUIRED_FIELD',
                },
                { status: 400 },
            );
        }

        if (body.limits.length === 0) {
            return NextResponse.json(
                {
                    error: 'At least one currency limit is required',
                    error_code: 'INVALID_PARAMETER',
                },
                { status: 400 },
            );
        }

        // Get gateway requirements to check supported currencies
        const requirements = getGatewayRequirements(gatewayId);
        const supportedCurrencies = requirements?.currencies || [gatewayConfig.currency];

        // Validate currency support for tenant
        const tenantCurrencies = [...mockTenantCurrencies.fiat, ...mockTenantCurrencies.crypto];

        // Validate each currency limit
        const seenCurrencies = new Set<string>();
        for (const limit of body.limits) {
            // Check required fields
            if (!limit.currency || typeof limit.currency !== 'string') {
                return NextResponse.json(
                    {
                        error: 'Each limit must have a valid currency',
                        error_code: 'INVALID_PARAMETER',
                    },
                    { status: 400 },
                );
            }

            // Check for duplicate currencies
            if (seenCurrencies.has(limit.currency)) {
                return NextResponse.json(
                    {
                        error: `Duplicate currency in limits: ${limit.currency}`,
                        error_code: 'INVALID_PARAMETER',
                    },
                    { status: 400 },
                );
            }
            seenCurrencies.add(limit.currency);

            // Check if currency is supported by the gateway
            if (!supportedCurrencies.includes(limit.currency)) {
                return NextResponse.json(
                    {
                        error: `Currency ${limit.currency} is not supported by this gateway. Supported currencies: ${supportedCurrencies.join(', ')}`,
                        error_code: 'UNSUPPORTED_CURRENCY',
                    },
                    { status: 400 },
                );
            }

            // Check if currency is supported by tenant
            if (!tenantCurrencies.includes(limit.currency)) {
                return NextResponse.json(
                    {
                        error: `Currency ${limit.currency} is not supported by tenant`,
                        error_code: 'UNSUPPORTED_CURRENCY',
                    },
                    { status: 400 },
                );
            }

            // Validate min_amount
            if (
                limit.min_amount === undefined ||
                typeof limit.min_amount !== 'number' ||
                limit.min_amount < 0
            ) {
                return NextResponse.json(
                    {
                        error: `min_amount must be a non-negative number for ${limit.currency}`,
                        error_code: 'INVALID_PARAMETER',
                    },
                    { status: 400 },
                );
            }

            // Validate max_amount
            if (
                limit.max_amount === undefined ||
                typeof limit.max_amount !== 'number' ||
                limit.max_amount <= 0
            ) {
                return NextResponse.json(
                    {
                        error: `max_amount must be a positive number for ${limit.currency}`,
                        error_code: 'INVALID_PARAMETER',
                    },
                    { status: 400 },
                );
            }

            // Validate min < max
            if (limit.min_amount >= limit.max_amount) {
                return NextResponse.json(
                    {
                        error: `min_amount must be less than max_amount for ${limit.currency}`,
                        error_code: 'INVALID_PARAMETER',
                    },
                    { status: 400 },
                );
            }
        }

        // Validate display_order if provided
        if (body.display_order !== undefined) {
            if (typeof body.display_order !== 'number' || body.display_order < 0) {
                return NextResponse.json(
                    {
                        error: 'display_order must be a non-negative integer',
                        error_code: 'INVALID_PARAMETER',
                    },
                    { status: 400 },
                );
            }
        }

        // Validate selected_options for multi-option gateways
        if (body.selected_options !== undefined) {
            if (!Array.isArray(body.selected_options)) {
                return NextResponse.json(
                    { error: 'selected_options must be an array', error_code: 'INVALID_PARAMETER' },
                    { status: 400 },
                );
            }

            // Check if gateway supports payment options
            if (requirements && requirements.payment_options.length > 0) {
                const invalidOptions = body.selected_options.filter(
                    (option: string) => !requirements.payment_options.includes(option),
                );

                if (invalidOptions.length > 0) {
                    return NextResponse.json(
                        {
                            error: `Invalid selected options: ${invalidOptions.join(', ')}`,
                            error_code: 'INVALID_PARAMETER',
                        },
                        { status: 400 },
                    );
                }
            }
        }

        // Only run credential validation and connection test if credentials are provided
        const shouldTestConnection = body.credentials && Object.keys(body.credentials).length > 0;

        if (shouldTestConnection) {
            // Simplified credential validation - we know credentials exists here due to shouldTestConnection check
            const credentials = body.credentials!; // Non-null assertion since we checked above
            const credentialValidation = validateCredentials(gatewayConfig.provider, credentials);
            if (!credentialValidation.valid) {
                return NextResponse.json(
                    { error: credentialValidation.message, error_code: 'INVALID_CREDENTIALS' },
                    { status: 400 },
                );
            }

            // Simulate connection test
            const connectionTest = testGatewayConnection(gatewayConfig.provider);
            if (!connectionTest.success) {
                return NextResponse.json(
                    { error: connectionTest.message, error_code: 'CONNECTION_FAILED' },
                    { status: 400 },
                );
            }
        }

        // Configure the gateway
        try {
            const configParams = {
                is_enabled: body.is_enabled,
                credentials: body.credentials ?? {},
                limits: body.limits,
                display_order: body.display_order,
                selected_options: body.selected_options,
            };

            const success = configureMockGateway(tenantId, gatewayId, configParams);

            if (!success) {
                return NextResponse.json(
                    { error: 'Failed to configure gateway', error_code: 'INTERNAL_ERROR' },
                    { status: 500 },
                );
            }
        } catch (error: unknown) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';
            return NextResponse.json(
                { error: errorMessage, error_code: 'INVALID_CREDENTIALS' },
                { status: 400 },
            );
        }

        const response = {
            message: 'Gateway configured successfully',
            timestamp: Math.floor(Date.now() / 1000),
            request_id: `req-${Math.random().toString(36).slice(2)}`,
        };

        return NextResponse.json(response);
    } catch (error) {
        console.error('Error configuring gateway:', error);

        if (error instanceof SyntaxError) {
            return NextResponse.json(
                { error: 'Invalid JSON in request body', error_code: 'INVALID_JSON' },
                { status: 400 },
            );
        }

        return NextResponse.json(
            { error: 'Internal server error', error_code: 'INTERNAL_ERROR' },
            { status: 500 },
        );
    }
}

// Helper functions for credential validation and connection testing
function validateCredentials(
    provider: string,
    credentials: Record<string, string>,
): { valid: boolean; message: string } {
    if (!credentials || Object.keys(credentials).length === 0) {
        return { valid: false, message: 'Credentials are required' };
    }

    // Check if all provided fields have values
    for (const [field, value] of Object.entries(credentials)) {
        if (!value || value.trim().length === 0) {
            return { valid: false, message: `${field} cannot be empty` };
        }

        // Minimal length validation
        if (value.trim().length < 3) {
            return { valid: false, message: `${field} must be at least 3 characters long` };
        }
    }

    return { valid: true, message: 'Credentials are valid' };
}

function testGatewayConnection(provider: string): { success: boolean; message: string } {
    // Simulate connection test - in real implementation, this would make actual API calls

    // Simulate occasional connection failures for demonstration (5% chance)
    const shouldFail = Math.random() < 0.05;

    if (shouldFail) {
        return {
            success: false,
            message: `Failed to connect to ${provider}: Connection timeout or network error`,
        };
    }

    return {
        success: true,
        message: `Successfully connected to ${provider}`,
    };
}
