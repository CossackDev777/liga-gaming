import { NextRequest, NextResponse } from 'next/server';
import {
    getMockGatewayById,
    updateMockGateway,
    UpdateGatewayParams,
    PaymentOption,
    CurrencyLimit,
    supportedCurrencies,
    availableProviders,
} from '@/data/mock/Payment/gatewayMockData';

interface UpdateGatewayRequest {
    gateway_name?: string;
    provider?: string;
    type?: 'fiat' | 'crypto';
    flow_type?: 'SDK' | 'REDIRECT' | 'QR_DEEPLINK';
    adapter_class?: string;
    logo_url?: string;
    status?: 'active' | 'inactive' | 'maintenance';
    limits?: CurrencyLimit[];
    configuration?: {
        api_mode?: 'production' | 'sandbox';
        webhook_enabled?: boolean;
        required_fields?: string[];
        optional_fields?: string[];
        field_descriptions?: Record<string, string>;
    };
    payment_options?: Array<{
        option_id?: string;
        display_name?: string;
        icon_url?: string;
    }>;
}

export async function PATCH(
    req: NextRequest,
    { params }: { params: Promise<{ tenantId: string; gatewayId: string }> },
) {
    const { tenantId, gatewayId } = await params;

    try {
        const body: UpdateGatewayRequest = await req.json();
        let validatedPaymentOptions: PaymentOption[] | undefined;

        const existingGateway = getMockGatewayById(tenantId, gatewayId);
        if (!existingGateway) {
            return NextResponse.json(
                { error: 'Gateway not found', error_code: 'GATEWAY_NOT_FOUND' },
                { status: 404 },
            );
        }

        // Validate gateway_name
        if (body.gateway_name !== undefined && body.gateway_name.length > 100) {
            return NextResponse.json(
                {
                    error: 'Gateway name must be 100 characters or less',
                    error_code: 'INVALID_NAME',
                },
                { status: 400 },
            );
        }

        // Validate provider
        if (body.provider !== undefined) {
            const validProviders = availableProviders.map((p) => p.value);
            if (!validProviders.includes(body.provider)) {
                return NextResponse.json(
                    { error: 'Invalid provider specified', error_code: 'INVALID_PROVIDER' },
                    { status: 400 },
                );
            }
        }

        // Validate type
        if (body.type !== undefined && !['fiat', 'crypto'].includes(body.type)) {
            return NextResponse.json(
                { error: 'Type must be fiat or crypto', error_code: 'INVALID_TYPE' },
                { status: 400 },
            );
        }

        // Validate flow_type
        if (
            body.flow_type !== undefined &&
            !['SDK', 'REDIRECT', 'QR_DEEPLINK'].includes(body.flow_type)
        ) {
            return NextResponse.json(
                { error: 'Invalid flow type', error_code: 'INVALID_FLOW_TYPE' },
                { status: 400 },
            );
        }

        // Validate adapter_class
        if (body.adapter_class !== undefined && body.adapter_class.trim().length === 0) {
            return NextResponse.json(
                { error: 'Adapter class cannot be empty', error_code: 'INVALID_ADAPTER' },
                { status: 400 },
            );
        }

        // Validate logo_url
        if (body.logo_url !== undefined) {
            try {
                new URL(body.logo_url);
            } catch {
                return NextResponse.json(
                    { error: 'Invalid logo URL format', error_code: 'INVALID_URL' },
                    { status: 400 },
                );
            }
        }

        // Validate status
        if (
            body.status !== undefined &&
            !['active', 'inactive', 'maintenance'].includes(body.status)
        ) {
            return NextResponse.json(
                { error: 'Invalid status value', error_code: 'INVALID_STATUS' },
                { status: 400 },
            );
        }

        if (body.status && body.status !== existingGateway.status) {
            if (body.status === 'maintenance') {
                const hasActiveTransactions = Math.random() > 0.8;

                if (hasActiveTransactions) {
                    return NextResponse.json(
                        {
                            error: 'Cannot set maintenance mode with active transactions',
                            error_code: 'ACTIVE_TRANSACTIONS',
                        },
                        { status: 409 },
                    );
                }
            }
        }

        // Validate limits array if provided
        if (body.limits !== undefined) {
            if (!Array.isArray(body.limits)) {
                return NextResponse.json(
                    { error: 'Limits must be an array', error_code: 'INVALID_LIMITS' },
                    { status: 400 },
                );
            }

            if (body.limits.length === 0) {
                return NextResponse.json(
                    {
                        error: 'At least one currency limit is required',
                        error_code: 'INVALID_LIMITS',
                    },
                    { status: 400 },
                );
            }

            // Use type from body if provided, otherwise use existing gateway type
            const gatewayType = body.type || existingGateway.type;
            const validCurrencies =
                gatewayType === 'fiat' ? supportedCurrencies.fiat : supportedCurrencies.crypto;

            for (const limit of body.limits) {
                if (!limit.currency) {
                    return NextResponse.json(
                        { error: 'Each limit must have a currency', error_code: 'INVALID_LIMITS' },
                        { status: 400 },
                    );
                }

                if (!validCurrencies.includes(limit.currency)) {
                    return NextResponse.json(
                        {
                            error: `Invalid currency code: ${limit.currency}`,
                            error_code: 'INVALID_CURRENCY',
                        },
                        { status: 400 },
                    );
                }

                if (
                    limit.min_amount === undefined ||
                    limit.max_amount === undefined ||
                    limit.daily_limit === undefined
                ) {
                    return NextResponse.json(
                        {
                            error: 'Each limit must have min_amount, max_amount, and daily_limit',
                            error_code: 'INVALID_LIMITS',
                        },
                        { status: 400 },
                    );
                }

                if (limit.min_amount < 0 || limit.max_amount < 0 || limit.daily_limit < 0) {
                    return NextResponse.json(
                        {
                            error: 'All limits must be positive numbers',
                            error_code: 'INVALID_LIMITS',
                        },
                        { status: 400 },
                    );
                }

                if (limit.min_amount >= limit.max_amount) {
                    return NextResponse.json(
                        {
                            error: `Minimum amount must be less than maximum amount for ${limit.currency}`,
                            error_code: 'INVALID_LIMITS',
                        },
                        { status: 400 },
                    );
                }

                if (limit.daily_limit < limit.max_amount) {
                    return NextResponse.json(
                        {
                            error: `Daily limit must be greater than or equal to maximum amount for ${limit.currency}`,
                            error_code: 'INVALID_LIMITS',
                        },
                        { status: 400 },
                    );
                }
            }

            // Check for duplicate currencies
            const currencies = body.limits.map((l) => l.currency);
            if (new Set(currencies).size !== currencies.length) {
                return NextResponse.json(
                    { error: 'Duplicate currencies in limits', error_code: 'INVALID_LIMITS' },
                    { status: 400 },
                );
            }
        }

        if (body.configuration !== undefined) {
            const config = body.configuration;

            if (
                config.api_mode !== undefined &&
                !['production', 'sandbox'].includes(config.api_mode)
            ) {
                return NextResponse.json(
                    {
                        error: 'API mode must be production or sandbox',
                        error_code: 'INVALID_CONFIGURATION',
                    },
                    { status: 400 },
                );
            }

            if (config.required_fields !== undefined && !Array.isArray(config.required_fields)) {
                return NextResponse.json(
                    {
                        error: 'Required fields must be an array',
                        error_code: 'INVALID_CONFIGURATION',
                    },
                    { status: 400 },
                );
            }

            if (config.optional_fields !== undefined && !Array.isArray(config.optional_fields)) {
                return NextResponse.json(
                    {
                        error: 'Optional fields must be an array',
                        error_code: 'INVALID_CONFIGURATION',
                    },
                    { status: 400 },
                );
            }
        }

        if (body.payment_options !== undefined) {
            if (!Array.isArray(body.payment_options)) {
                return NextResponse.json(
                    {
                        error: 'Payment options must be an array',
                        error_code: 'INVALID_PAYMENT_OPTIONS',
                    },
                    { status: 400 },
                );
            }

            const validOptions: PaymentOption[] = [];

            for (const option of body.payment_options) {
                if (!option || typeof option !== 'object') {
                    return NextResponse.json(
                        {
                            error: 'Each payment option must be a valid object',
                            error_code: 'INVALID_PAYMENT_OPTIONS',
                        },
                        { status: 400 },
                    );
                }

                if (!option.option_id || typeof option.option_id !== 'string') {
                    return NextResponse.json(
                        {
                            error: 'Option ID is required and must be a string',
                            error_code: 'INVALID_PAYMENT_OPTIONS',
                        },
                        { status: 400 },
                    );
                }

                if (!option.display_name || typeof option.display_name !== 'string') {
                    return NextResponse.json(
                        {
                            error: 'Display name is required and must be a string',
                            error_code: 'INVALID_PAYMENT_OPTIONS',
                        },
                        { status: 400 },
                    );
                }

                if (!option.icon_url || typeof option.icon_url !== 'string') {
                    return NextResponse.json(
                        {
                            error: 'Icon URL is required and must be a string',
                            error_code: 'INVALID_PAYMENT_OPTIONS',
                        },
                        { status: 400 },
                    );
                }

                if (option.icon_url.trim() !== '') {
                    try {
                        new URL(option.icon_url);
                    } catch {
                        return NextResponse.json(
                            {
                                error: 'Invalid payment option icon URL',
                                error_code: 'INVALID_PAYMENT_OPTIONS',
                            },
                            { status: 400 },
                        );
                    }
                }

                validOptions.push({
                    option_id: option.option_id,
                    display_name: option.display_name,
                    icon_url: option.icon_url,
                });
            }

            const optionIds = validOptions.map((opt) => opt.option_id);
            if (new Set(optionIds).size !== optionIds.length) {
                return NextResponse.json(
                    {
                        error: 'Payment option IDs must be unique',
                        error_code: 'INVALID_PAYMENT_OPTIONS',
                    },
                    { status: 400 },
                );
            }

            validatedPaymentOptions = validOptions;
        }

        // Build update data
        const updateData: UpdateGatewayParams = {};

        if (body.gateway_name !== undefined) updateData.gateway_name = body.gateway_name;
        if (body.provider !== undefined) updateData.provider = body.provider;
        if (body.type !== undefined) updateData.type = body.type;
        if (body.flow_type !== undefined) updateData.flow_type = body.flow_type;
        if (body.adapter_class !== undefined) updateData.adapter_class = body.adapter_class;
        if (body.logo_url !== undefined) updateData.logo_url = body.logo_url;
        if (body.status !== undefined && body.status !== 'maintenance') {
            updateData.status = body.status;
        }
        if (body.limits !== undefined) updateData.limits = body.limits;
        if (body.configuration !== undefined) updateData.configuration = body.configuration;
        if (validatedPaymentOptions !== undefined) {
            updateData.payment_options = validatedPaymentOptions;
        }

        if (Object.keys(updateData).length === 0) {
            return NextResponse.json(
                { error: 'No fields provided for update', error_code: 'NO_UPDATE_FIELDS' },
                { status: 400 },
            );
        }

        const updatedGateway = updateMockGateway(tenantId, gatewayId, updateData);

        if (!updatedGateway) {
            return NextResponse.json(
                { error: 'Failed to update gateway', error_code: 'UPDATE_FAILED' },
                { status: 500 },
            );
        }

        const response = {
            success: true,
            message: 'Gateway updated successfully',
            timestamp: Math.floor(Date.now() / 1000),
            request_id: `req-${Math.random().toString(36).slice(2)}`,
        };

        return NextResponse.json(response);
    } catch (error) {
        console.error('Error updating payment gateway:', error);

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
