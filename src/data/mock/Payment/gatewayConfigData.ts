import { v4 as uuid } from 'uuid';

export interface CurrencyLimit {
    currency: string;
    min_amount: number;
    max_amount: number;
}

export interface GatewayConfigResponse {
    gateway_id: string;
    gateway_code: string;
    gateway_name: string;
    provider: string;
    type: 'fiat' | 'crypto';
    currency: string;
    currencies: string[];
    logo_url: string;
    tenant_config: TenantGatewayConfig | null;
}

export interface TenantGatewayConfig {
    config_id: string;
    is_enabled: boolean;
    credentials_configured: boolean;
    limits: CurrencyLimit[];
    display_order: number;
    last_updated: number;
}

export interface ConfigureGatewayParams {
    is_enabled: boolean;
    credentials: Record<string, string>;
    limits: CurrencyLimit[];
    display_order?: number;
    selected_options?: string[];
}

const availableGateways = [
    {
        gateway_id: 'gw-550e8400-e29b-41d4',
        gateway_code: 'stripe_multi',
        gateway_name: 'Stripe Multi-Currency Gateway',
        provider: 'stripe',
        type: 'fiat' as const,
        currency: 'USD',
        currencies: ['USD', 'EUR'],
        logo_url: 'https://placehold.co/400',
        required_fields: ['api_key', 'webhook_secret'],
        optional_fields: ['statement_descriptor'],
        payment_options: ['card', 'apple_pay', 'google_pay', 'link'],
    },
    {
        gateway_id: 'gw-660e8400-e29b-41d4',
        gateway_code: 'paypal_usd',
        gateway_name: 'PayPal USD Gateway',
        provider: 'paypal',
        type: 'fiat' as const,
        currency: 'USD',
        currencies: ['USD'],
        logo_url: 'https://placehold.co/400',
        required_fields: ['client_id', 'client_secret'],
        optional_fields: ['webhook_id'],
        payment_options: ['paypal', 'pay_later', 'venmo', 'credit_card'],
    },
    {
        gateway_id: 'gw-770e8400-e29b-41d4',
        gateway_code: 'fpx_myr',
        gateway_name: 'FPX MYR Gateway',
        provider: 'fpx',
        type: 'fiat' as const,
        currency: 'MYR',
        currencies: ['MYR'],
        logo_url: 'https://placehold.co/400',
        required_fields: ['merchant_id', 'api_key'],
        optional_fields: [],
        payment_options: ['maybank', 'cimb', 'publicbank', 'rhb', 'hongleong', 'ambank'],
    },
    {
        gateway_id: 'gw-880e8400-e29b-41d4',
        gateway_code: 'promptpay_thb',
        gateway_name: 'PromptPay THB Gateway',
        provider: 'promptpay',
        type: 'fiat' as const,
        currency: 'THB',
        currencies: ['THB'],
        logo_url: 'https://placehold.co/400',
        required_fields: ['merchant_id', 'callback_url'],
        optional_fields: ['timeout_seconds'],
        payment_options: ['qr_code', 'mobile_number', 'national_id'],
    },
    {
        gateway_id: 'gw-990e8400-e29b-41d4',
        gateway_code: 'binance_usdt',
        gateway_name: 'Binance Pay USDT Gateway',
        provider: 'binance_pay',
        type: 'crypto' as const,
        currency: 'USDT',
        currencies: ['USDT'],
        logo_url: 'https://placehold.co/400',
        required_fields: ['api_key', 'secret_key'],
        optional_fields: ['merchant_name'],
        payment_options: ['binance_pay', 'trust_wallet', 'metamask'],
    },
    {
        gateway_id: 'gw-aa0e8400-e29b-41d4',
        gateway_code: 'stripe_eur',
        gateway_name: 'Stripe EUR Gateway',
        provider: 'stripe',
        type: 'fiat' as const,
        currency: 'EUR',
        currencies: ['EUR'],
        logo_url: 'https://placehold.co/400',
        required_fields: ['api_key', 'webhook_secret'],
        optional_fields: ['statement_descriptor'],
        payment_options: ['card', 'apple_pay', 'google_pay', 'sepa_debit', 'ideal', 'sofort'],
    },
    {
        gateway_id: 'gw-bb0e8400-e29b-41d4',
        gateway_code: 'paypal_eur',
        gateway_name: 'PayPal EUR Gateway',
        provider: 'paypal',
        type: 'fiat' as const,
        currency: 'EUR',
        currencies: ['EUR'],
        logo_url: 'https://placehold.co/400',
        required_fields: ['client_id', 'client_secret'],
        optional_fields: ['webhook_id'],
        payment_options: ['paypal', 'pay_later', 'credit_card', 'sepa'],
    },
    {
        gateway_id: 'gw-cc0e8400-e29b-41d4',
        gateway_code: 'binance_btc',
        gateway_name: 'Binance Pay BTC Gateway',
        provider: 'binance_pay',
        type: 'crypto' as const,
        currency: 'BTC',
        currencies: ['BTC'],
        logo_url: 'https://placehold.co/400',
        required_fields: ['api_key', 'secret_key'],
        optional_fields: ['merchant_name'],
        payment_options: ['binance_pay', 'trust_wallet', 'metamask', 'coinbase_wallet'],
    },
];

function generateTenantConfigs(): Record<string, TenantGatewayConfig> {
    const now = Math.floor(Date.now() / 1000);

    const configuredGateways = [
        'gw-550e8400-e29b-41d4',
        'gw-770e8400-e29b-41d4',
        'gw-990e8400-e29b-41d4',
    ];

    const configs: Record<string, TenantGatewayConfig> = {};

    configuredGateways.forEach((gatewayId, index) => {
        const gateway = availableGateways.find((g) => g.gateway_id === gatewayId);
        const limits: CurrencyLimit[] =
            gateway?.currencies.map((currency) => ({
                currency,
                min_amount: 10 + index * 5,
                max_amount: 5000 + index * 2500,
            })) || [];

        configs[gatewayId] = {
            config_id: `cfg-${uuid()}`,
            is_enabled: index < 2,
            credentials_configured: true,
            limits,
            display_order: index + 1,
            last_updated: now - index * 86400,
        };
    });

    return configs;
}

declare global {
    var mockGatewayConfigsGlobal: Record<string, Record<string, TenantGatewayConfig>> | undefined;
}

if (!globalThis.mockGatewayConfigsGlobal) {
    globalThis.mockGatewayConfigsGlobal = {};
}

const mockTenantConfigs = globalThis.mockGatewayConfigsGlobal;

export function getMockGatewayConfigs(tenantId: string): GatewayConfigResponse[] {
    if (!mockTenantConfigs[tenantId]) {
        mockTenantConfigs[tenantId] = generateTenantConfigs();
    }

    const tenantConfigs = mockTenantConfigs[tenantId];

    return availableGateways.map((gateway) => ({
        gateway_id: gateway.gateway_id,
        gateway_code: gateway.gateway_code,
        gateway_name: gateway.gateway_name,
        provider: gateway.provider,
        type: gateway.type,
        currency: gateway.currency,
        currencies: gateway.currencies,
        logo_url: gateway.logo_url,
        tenant_config: tenantConfigs[gateway.gateway_id] || null,
    }));
}

export function configureMockGateway(
    tenantId: string,
    gatewayId: string,
    configData: ConfigureGatewayParams,
): boolean {
    if (!mockTenantConfigs[tenantId]) {
        mockTenantConfigs[tenantId] = {};
    }

    const gateway = availableGateways.find((g) => g.gateway_id === gatewayId);
    if (!gateway) {
        return false;
    }

    if (configData.credentials && Object.keys(configData.credentials).length > 0) {
        const emptyFields = Object.entries(configData.credentials).filter(
            ([, value]) => !value || value.trim().length === 0,
        );
        if (emptyFields.length > 0) {
            throw new Error(
                `Empty credential fields: ${emptyFields.map(([key]) => key).join(', ')}`,
            );
        }
    }

    if (!configData.limits || configData.limits.length === 0) {
        throw new Error('At least one currency limit is required');
    }

    for (const limit of configData.limits) {
        if (!limit.currency || !gateway.currencies.includes(limit.currency)) {
            throw new Error(`Invalid currency: ${limit.currency}`);
        }
        if (limit.min_amount < 0 || limit.max_amount < 0) {
            throw new Error('Limits must be positive numbers');
        }
        if (limit.min_amount >= limit.max_amount) {
            throw new Error(`Min amount must be less than max amount for ${limit.currency}`);
        }
    }

    const now = Math.floor(Date.now() / 1000);
    const existingConfig = mockTenantConfigs[tenantId][gatewayId];

    mockTenantConfigs[tenantId][gatewayId] = {
        config_id: existingConfig?.config_id || `cfg-${uuid()}`,
        is_enabled: configData.is_enabled,
        credentials_configured:
            configData.credentials && Object.keys(configData.credentials).length > 0
                ? true
                : existingConfig?.credentials_configured || false,
        limits: configData.limits,
        display_order: configData.display_order ?? existingConfig?.display_order ?? 1,
        last_updated: now,
    };

    return true;
}

export function getGatewayRequirements(gatewayId: string) {
    const gateway = availableGateways.find((g) => g.gateway_id === gatewayId);
    if (!gateway) {
        return null;
    }

    return {
        required_fields: gateway.required_fields,
        optional_fields: gateway.optional_fields,
        payment_options: gateway.payment_options || [],
        currencies: gateway.currencies,
    };
}

export const mockTenantCurrencies = {
    fiat: ['USD', 'EUR', 'MYR', 'THB'],
    crypto: ['USDT', 'BTC', 'ETH'],
};
