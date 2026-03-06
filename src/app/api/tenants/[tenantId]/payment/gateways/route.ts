import {
    getMockGateways,
    availableProviders,
    supportedCurrencies,
    createMockGateway,
} from '@/data/mock/Payment/gatewayMockData';
import { NextRequest, NextResponse } from 'next/server';

interface PaymentOption {
    option_id: string;
    display_name: string;
    icon_url: string;
}

interface CurrencyLimit {
    currency: string;
    min_amount: number;
    max_amount: number;
    daily_limit: number;
}

interface CreateGatewayRequest {
    gateway_code: string;
    gateway_name: string;
    provider: string;
    type: 'fiat' | 'crypto';
    flow_type: 'SDK' | 'REDIRECT' | 'QR_DEEPLINK';
    adapter_class: string;
    logo_url: string;
    payment_options?: PaymentOption[];
    configuration: {
        api_mode: 'production' | 'sandbox';
        webhook_enabled?: boolean;
        required_fields: string[];
        optional_fields: string[];
        field_descriptions?: Record<string, string>;
    };
    limits: CurrencyLimit[]; // Changed from single object to array
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ tenantId: string }> }) {
    const { tenantId } = await params;
    const searchParams = req.nextUrl.searchParams;

    const page = parseInt(searchParams.get('page') || '1');
    const pageSize = parseInt(searchParams.get('page_size') || '20');
    const statusFilter = searchParams.get('status');
    const providerFilter = searchParams.get('provider');
    const currencyFilter = searchParams.get('currency');
    const typeFilter = searchParams.get('type');
    const searchQuery = searchParams.get('search');

    try {
        if (page < 1) {
            return NextResponse.json(
                { error: 'Page must be greater than 0', error_code: 'INVALID_PARAMETER' },
                { status: 400 },
            );
        }

        if (pageSize < 1 || pageSize > 100) {
            return NextResponse.json(
                { error: 'Page size must be between 1 and 100', error_code: 'INVALID_PARAMETER' },
                { status: 400 },
            );
        }

        if (statusFilter && !['active', 'inactive', 'maintenance'].includes(statusFilter)) {
            return NextResponse.json(
                { error: 'Invalid status filter', error_code: 'INVALID_PARAMETER' },
                { status: 400 },
            );
        }

        if (typeFilter && !['fiat', 'crypto'].includes(typeFilter)) {
            return NextResponse.json(
                { error: 'Invalid type filter', error_code: 'INVALID_PARAMETER' },
                { status: 400 },
            );
        }

        if (searchQuery && searchQuery.length < 3) {
            return NextResponse.json(
                {
                    error: 'Search query must be at least 3 characters',
                    error_code: 'INVALID_PARAMETER',
                },
                { status: 400 },
            );
        }

        let gateways = getMockGateways(tenantId);

        if (statusFilter) {
            gateways = gateways.filter((gateway) => gateway.status === statusFilter);
        }

        if (providerFilter) {
            gateways = gateways.filter((gateway) => gateway.provider === providerFilter);
        }

        if (currencyFilter) {
            gateways = gateways.filter((gateway) => gateway.currencies.includes(currencyFilter));
        }

        if (typeFilter) {
            gateways = gateways.filter((gateway) => gateway.type === typeFilter);
        }

        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            gateways = gateways.filter(
                (gateway) =>
                    gateway.gateway_name.toLowerCase().includes(query) ||
                    gateway.gateway_code.toLowerCase().includes(query),
            );
        }

        const totalCount = gateways.length;
        const totalPages = Math.ceil(totalCount / pageSize);
        const startIndex = (page - 1) * pageSize;
        const endIndex = startIndex + pageSize;
        const paginatedGateways = gateways.slice(startIndex, endIndex);

        const response = {
            gateways: paginatedGateways,
            page,
            page_size: pageSize,
            total_count: totalCount,
            total_pages: totalPages,
            timestamp: Math.floor(Date.now() / 1000),
            request_id: `req-${Math.random().toString(36).slice(2)}`,
        };

        return NextResponse.json(response);
    } catch (error) {
        console.error('Error fetching payment gateways:', error);
        return NextResponse.json(
            { error: 'Internal server error', error_code: 'INTERNAL_ERROR' },
            { status: 500 },
        );
    }
}

export async function POST(
    req: NextRequest,
    { params }: { params: Promise<{ tenantId: string }> },
) {
    const { tenantId } = await params;

    try {
        const body: CreateGatewayRequest = await req.json();

        const requiredFields = [
            'gateway_code',
            'gateway_name',
            'provider',
            'type',
            'flow_type',
            'adapter_class',
            'logo_url',
            'configuration',
            'limits',
        ];

        for (const field of requiredFields) {
            if (!body[field as keyof CreateGatewayRequest]) {
                return NextResponse.json(
                    { error: `Missing required field: ${field}`, error_code: 'MISSING_FIELD' },
                    { status: 400 },
                );
            }
        }

        // Validate limits is an array and not empty
        if (!Array.isArray(body.limits) || body.limits.length === 0) {
            return NextResponse.json(
                { error: 'Limits must be a non-empty array', error_code: 'INVALID_LIMITS' },
                { status: 400 },
            );
        }

        const gatewayCode = body.gateway_code;
        if (!/^[a-zA-Z0-9_]{3,50}$/.test(gatewayCode)) {
            return NextResponse.json(
                {
                    error: 'Gateway code must be 3-50 alphanumeric characters',
                    error_code: 'INVALID_GATEWAY_CODE',
                },
                { status: 400 },
            );
        }

        const existingGateways = getMockGateways(tenantId);
        if (existingGateways.some((g) => g.gateway_code === gatewayCode)) {
            return NextResponse.json(
                { error: 'Gateway code already exists', error_code: 'GATEWAY_CODE_EXISTS' },
                { status: 409 },
            );
        }

        const validProviders = availableProviders.map((p) => p.value);
        if (!validProviders.includes(body.provider)) {
            return NextResponse.json(
                { error: 'Invalid provider specified', error_code: 'INVALID_PROVIDER' },
                { status: 400 },
            );
        }

        if (!['fiat', 'crypto'].includes(body.type)) {
            return NextResponse.json(
                { error: 'Type must be fiat or crypto', error_code: 'INVALID_TYPE' },
                { status: 400 },
            );
        }

        // Validate each currency limit
        const validCurrencies =
            body.type === 'fiat' ? supportedCurrencies.fiat : supportedCurrencies.crypto;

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

            if (limit.min_amount < 0 || limit.max_amount < 0 || limit.daily_limit < 0) {
                return NextResponse.json(
                    { error: 'All limits must be positive numbers', error_code: 'INVALID_LIMITS' },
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

        if (!['SDK', 'REDIRECT', 'QR_DEEPLINK'].includes(body.flow_type)) {
            return NextResponse.json(
                { error: 'Invalid flow type', error_code: 'INVALID_FLOW_TYPE' },
                { status: 400 },
            );
        }

        if (body.gateway_name.length > 100) {
            return NextResponse.json(
                {
                    error: 'Gateway name must be 100 characters or less',
                    error_code: 'INVALID_NAME',
                },
                { status: 400 },
            );
        }

        try {
            new URL(body.logo_url);
        } catch {
            return NextResponse.json(
                { error: 'Invalid logo URL format', error_code: 'INVALID_URL' },
                { status: 400 },
            );
        }

        const config = body.configuration;
        if (!config.required_fields || !Array.isArray(config.required_fields)) {
            return NextResponse.json(
                {
                    error: 'Configuration must include required_fields array',
                    error_code: 'INVALID_CONFIGURATION',
                },
                { status: 400 },
            );
        }

        if (!config.optional_fields || !Array.isArray(config.optional_fields)) {
            return NextResponse.json(
                {
                    error: 'Configuration must include optional_fields array',
                    error_code: 'INVALID_CONFIGURATION',
                },
                { status: 400 },
            );
        }

        if (!['production', 'sandbox'].includes(config.api_mode)) {
            return NextResponse.json(
                {
                    error: 'API mode must be production or sandbox',
                    error_code: 'INVALID_CONFIGURATION',
                },
                { status: 400 },
            );
        }

        if (body.payment_options) {
            if (!Array.isArray(body.payment_options)) {
                return NextResponse.json(
                    {
                        error: 'Payment options must be an array',
                        error_code: 'INVALID_PAYMENT_OPTIONS',
                    },
                    { status: 400 },
                );
            }

            for (const option of body.payment_options) {
                if (!option.option_id || !option.display_name || !option.icon_url) {
                    return NextResponse.json(
                        {
                            error: 'Payment options must include option_id, display_name, and icon_url',
                            error_code: 'INVALID_PAYMENT_OPTIONS',
                        },
                        { status: 400 },
                    );
                }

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

            const optionIds = body.payment_options.map((opt: PaymentOption) => opt.option_id);
            if (new Set(optionIds).size !== optionIds.length) {
                return NextResponse.json(
                    {
                        error: 'Payment option IDs must be unique',
                        error_code: 'INVALID_PAYMENT_OPTIONS',
                    },
                    { status: 400 },
                );
            }
        }

        const newGateway = createMockGateway(tenantId, {
            gateway_code: body.gateway_code,
            gateway_name: body.gateway_name,
            provider: body.provider,
            type: body.type,
            flow_type: body.flow_type,
            adapter_class: body.adapter_class,
            logo_url: body.logo_url,
            payment_options: body.payment_options,
            configuration: {
                api_mode: config.api_mode,
                webhook_enabled: config.webhook_enabled || false,
                required_fields: config.required_fields,
                optional_fields: config.optional_fields,
                field_descriptions: config.field_descriptions || {},
            },
            limits: body.limits,
        });

        const response = {
            gateway_id: newGateway.gateway_id,
            gateway_code: newGateway.gateway_code,
            gateway_name: newGateway.gateway_name,
            provider: newGateway.provider,
            type: newGateway.type,
            currencies: newGateway.currencies,
            flow_type: newGateway.flow_type,
            status: newGateway.status,
            logo_url: newGateway.logo_url,
            created_at: newGateway.created_at,
            message: 'Gateway created successfully',
            timestamp: Math.floor(Date.now() / 1000),
            request_id: `req-${Math.random().toString(36).slice(2)}`,
        };

        return NextResponse.json(response, { status: 201 });
    } catch (error) {
        console.error('Error creating payment gateway:', error);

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
