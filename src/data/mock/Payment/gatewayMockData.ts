import { v4 as uuid } from 'uuid';

export interface PaymentOption {
    option_id: string;
    display_name: string;
    icon_url: string;
}

export interface GatewayConfiguration {
    api_mode: 'production' | 'sandbox';
    webhook_enabled: boolean;
    required_fields: string[];
    optional_fields: string[];
    field_descriptions: Record<string, string>;
}

export interface CurrencyLimit {
    currency: string;
    min_amount: number;
    max_amount: number;
    daily_limit: number;
}

export interface PaymentGateway {
    gateway_id: string;
    gateway_code: string;
    gateway_name: string;
    provider: string;
    type: 'fiat' | 'crypto';
    currencies: string[];
    flow_type: 'SDK' | 'REDIRECT' | 'QR_DEEPLINK';
    adapter_class: string;
    logo_url: string;
    payment_options?: PaymentOption[];
    configuration: GatewayConfiguration;
    limits: CurrencyLimit[];
    status: 'active' | 'inactive' | 'maintenance';
    created_at: number;
    updated_at: number;
    usage_stats?: {
        total_transactions: number;
        success_rate: number;
        total_volume: number;
    };
}

export interface CreateGatewayParams {
    gateway_code: string;
    gateway_name: string;
    provider: string;
    type: 'fiat' | 'crypto';
    flow_type: 'SDK' | 'REDIRECT' | 'QR_DEEPLINK';
    adapter_class: string;
    logo_url: string;
    payment_options?: PaymentOption[];
    configuration: GatewayConfiguration;
    limits: CurrencyLimit[];
}

export interface UpdateGatewayParams {
    gateway_name?: string;
    provider?: string;
    type?: 'fiat' | 'crypto';
    flow_type?: 'SDK' | 'REDIRECT' | 'QR_DEEPLINK';
    adapter_class?: string;
    logo_url?: string;
    status?: 'active' | 'inactive' | 'maintenance';
    configuration?: Partial<GatewayConfiguration>;
    limits?: CurrencyLimit[];
    payment_options?: PaymentOption[];
}

const initialGateways: PaymentGateway[] = [
    {
        gateway_id: 'gw-550e8400-e29b-41d4',
        gateway_code: 'stripe_multi',
        gateway_name: 'Stripe Multi-Currency Gateway',
        provider: 'stripe',
        type: 'fiat',
        currencies: ['USD', 'EUR'],
        flow_type: 'SDK',
        adapter_class: 'StripeAdapter',
        logo_url: 'https://placehold.co/400',
        payment_options: [
            { option_id: 'card', display_name: 'Card', icon_url: 'https://placehold.co/400' },
            {
                option_id: 'apple_pay',
                display_name: 'Apple Pay',
                icon_url: 'https://placehold.co/400',
            },
        ],
        configuration: {
            api_mode: 'production',
            webhook_enabled: true,
            required_fields: ['api_key', 'webhook_secret'],
            optional_fields: ['statement_descriptor'],
            field_descriptions: {
                api_key: 'API key from Stripe Dashboard',
                webhook_secret: 'Webhook signing secret',
            },
        },
        limits: [
            {
                currency: 'USD',
                min_amount: 10,
                max_amount: 10000,
                daily_limit: 50000,
            },
            {
                currency: 'EUR',
                min_amount: 10,
                max_amount: 9000,
                daily_limit: 45000,
            },
        ],
        status: 'active',
        created_at: 1740000000,
        updated_at: 1742000000,
        usage_stats: {
            total_transactions: 1523,
            success_rate: 98.5,
            total_volume: 1250000.0,
        },
    },
    {
        gateway_id: 'gw-660e8400-e29b-41d4',
        gateway_code: 'fpx_myr',
        gateway_name: 'FPX Malaysia',
        provider: 'fpx',
        type: 'fiat',
        currencies: ['MYR'],
        flow_type: 'REDIRECT',
        adapter_class: 'FPXAdapter',
        logo_url: 'https://placehold.co/400',
        payment_options: [
            { option_id: 'maybank', display_name: 'Maybank', icon_url: 'https://placehold.co/400' },
            { option_id: 'cimb', display_name: 'CIMB Bank', icon_url: 'https://placehold.co/400' },
        ],
        configuration: {
            api_mode: 'production',
            webhook_enabled: true,
            required_fields: ['merchant_id', 'api_key'],
            optional_fields: [],
            field_descriptions: {
                merchant_id: 'Merchant ID from FPX portal',
                api_key: 'API key for FPX integration',
            },
        },
        limits: [
            {
                currency: 'MYR',
                min_amount: 10,
                max_amount: 30000,
                daily_limit: 100000,
            },
        ],
        status: 'active',
        created_at: 1740000000,
        updated_at: 1742000000,
        usage_stats: {
            total_transactions: 892,
            success_rate: 96.2,
            total_volume: 850000.0,
        },
    },
];

export const availableProviders = [
    { label: 'Stripe', value: 'stripe' },
    { label: 'PayPal', value: 'paypal' },
    { label: 'FPX', value: 'fpx' },
    { label: 'PromptPay', value: 'promptpay' },
    { label: 'Binance Pay', value: 'binance_pay' },
];

export const supportedCurrencies = {
    fiat: ['USD', 'EUR', 'MYR', 'THB', 'SGD', 'PHP'],
    crypto: ['BTC', 'ETH', 'USDT', 'USDC'],
};

declare global {
    var mockGatewaysGlobal: Record<string, PaymentGateway[]> | undefined;
}

if (!globalThis.mockGatewaysGlobal) {
    globalThis.mockGatewaysGlobal = {};
}

const mockGatewaysByTenant = globalThis.mockGatewaysGlobal;

export function getMockGateways(tenantId: string): PaymentGateway[] {
    if (!mockGatewaysByTenant[tenantId]) {
        mockGatewaysByTenant[tenantId] = [...initialGateways];
    }
    return mockGatewaysByTenant[tenantId];
}

export function getMockGatewayById(tenantId: string, gatewayId: string): PaymentGateway | null {
    const gateways = getMockGateways(tenantId);
    return gateways.find((g) => g.gateway_id === gatewayId) || null;
}

export function createMockGateway(
    tenantId: string,
    gatewayData: CreateGatewayParams,
): PaymentGateway {
    const now = Math.floor(Date.now() / 1000);
    const gateways = getMockGateways(tenantId);

    const existingGateway = gateways.find(
        (g) => g.gateway_code.toLowerCase() === gatewayData.gateway_code.toLowerCase(),
    );
    if (existingGateway) {
        throw new Error('GATEWAY_CODE_EXISTS');
    }

    // Validate limits array
    if (!gatewayData.limits || gatewayData.limits.length === 0) {
        throw new Error('At least one currency limit is required');
    }

    // Validate each limit has valid values
    for (const limit of gatewayData.limits) {
        if (!limit.currency || limit.min_amount < 0 || limit.max_amount <= limit.min_amount) {
            throw new Error('INVALID_LIMITS');
        }
    }

    const newGateway: PaymentGateway = {
        gateway_id: `gw-${uuid()}`,
        gateway_code: gatewayData.gateway_code,
        gateway_name: gatewayData.gateway_name,
        provider: gatewayData.provider,
        type: gatewayData.type,
        currencies: gatewayData.limits.map((l) => l.currency),
        flow_type: gatewayData.flow_type,
        adapter_class: gatewayData.adapter_class,
        logo_url: gatewayData.logo_url,
        payment_options: gatewayData.payment_options || [],
        configuration: gatewayData.configuration,
        limits: gatewayData.limits,
        status: 'active',
        created_at: now,
        updated_at: now,
        usage_stats: {
            total_transactions: 0,
            success_rate: 0,
            total_volume: 0,
        },
    };

    gateways.push(newGateway);
    return newGateway;
}

export function updateMockGateway(
    tenantId: string,
    gatewayId: string,
    updates: UpdateGatewayParams,
): PaymentGateway | null {
    const gateways = getMockGateways(tenantId);
    const index = gateways.findIndex((g) => g.gateway_id === gatewayId);

    if (index === -1) {
        return null;
    }

    const gateway = gateways[index];
    const now = Math.floor(Date.now() / 1000);

    // If updating limits, validate them
    if (updates.limits) {
        if (updates.limits.length === 0) {
            throw new Error('At least one currency limit is required');
        }
        for (const limit of updates.limits) {
            if (!limit.currency || limit.min_amount < 0 || limit.max_amount <= limit.min_amount) {
                throw new Error('INVALID_LIMITS');
            }
        }
    }

    // Merge configuration if provided
    const mergedConfiguration = updates.configuration
        ? { ...gateway.configuration, ...updates.configuration }
        : gateway.configuration;

    const updatedGateway: PaymentGateway = {
        ...gateway,
        ...(updates.gateway_name && { gateway_name: updates.gateway_name }),
        ...(updates.provider && { provider: updates.provider }),
        ...(updates.type && { type: updates.type }),
        ...(updates.flow_type && { flow_type: updates.flow_type }),
        ...(updates.adapter_class && { adapter_class: updates.adapter_class }),
        ...(updates.logo_url && { logo_url: updates.logo_url }),
        ...(updates.status && { status: updates.status }),
        configuration: mergedConfiguration,
        ...(updates.limits && {
            limits: updates.limits,
            currencies: updates.limits.map((l) => l.currency),
        }),
        ...(updates.payment_options && { payment_options: updates.payment_options }),
        updated_at: now,
    };

    gateways[index] = updatedGateway;
    return updatedGateway;
}

export function deleteMockGateway(tenantId: string, gatewayId: string): boolean {
    const gateways = getMockGateways(tenantId);
    const index = gateways.findIndex((g) => g.gateway_id === gatewayId);

    if (index === -1) {
        return false;
    }

    gateways.splice(index, 1);
    return true;
}
