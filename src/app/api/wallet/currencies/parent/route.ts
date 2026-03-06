import { GetWalletParentCurrenciesResponse } from '@/types/currenciesTypes';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
    const searchParams = req.nextUrl.searchParams;
    const tenantId = searchParams.get('tenant_id');

    // Validate required tenant_id parameter
    if (!tenantId) {
        return NextResponse.json(
            {
                error: 'Missing required parameter',
                message: 'tenant_id is required',
                timestamp: Date.now(),
            },
            { status: 400 },
        );
    }

    // Validate tenant_id format (basic UUID check)
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(tenantId)) {
        return NextResponse.json(
            {
                error: 'Invalid parameter',
                message: 'tenant_id must be a valid UUID',
                timestamp: Date.now(),
            },
            { status: 400 },
        );
    }

    const currencies = [
        'USD',
        'EUR',
        'GBP',
        'JPY',
        'AUD',
        'CAD',
        'CHF',
        'CNY',
        'MYR',
        'THB',
        'SGD',
        'INR',
        'BRL',
        'ZAR',
        'KRW',
        'HKD',
        'NZD',
        'SEK',
        'NOK',
        'DKK',
        'PLN',
        'CZK',
        'HUF',
        'ILS',
        'BTC',
        'ETH',
        'LTC',
        'XRP',
        'ADA',
    ];

    const response: GetWalletParentCurrenciesResponse = {
        currencies,
        total_count: currencies.length,
        request_id: `req-${Math.random().toString(36).substring(2, 11)}-${Date.now()}`,
    };

    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 100));

    return NextResponse.json(response, { status: 200 });
}
