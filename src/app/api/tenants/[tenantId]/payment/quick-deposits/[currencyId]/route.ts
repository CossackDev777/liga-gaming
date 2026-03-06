import { updateMockQuickDeposit } from '@/data/mock/Payment/paymentConfigData';
import { NextRequest, NextResponse } from 'next/server';

interface UpdateQuickDepositRequest {
  amounts: number[];
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ tenantId: string; currencyId: string }> },
) {
  const { tenantId, currencyId } = await params;

  try {
    const body: UpdateQuickDepositRequest = await req.json();

    if (!Array.isArray(body.amounts)) {
      return NextResponse.json(
        { error: 'Amounts must be an array', error_code: 'INVALID_AMOUNTS' },
        { status: 400 },
      );
    }

    if (body.amounts.length > 6) {
      return NextResponse.json(
        {
          error: 'Too many amounts provided. Maximum 6 amounts allowed.',
          error_code: 'TOO_MANY_AMOUNTS',
        },
        { status: 400 },
      );
    }

    if (body.amounts.some((amount) => amount <= 0)) {
      return NextResponse.json(
        { error: 'All amounts must be positive', error_code: 'INVALID_AMOUNTS' },
        { status: 400 },
      );
    }

    const sortedAmounts = [...new Set(body.amounts)].sort((a, b) => a - b);

    const supportedCurrencies = ['USD', 'EUR', 'GBP', 'THB', 'MYR', 'SGD'];
    if (!supportedCurrencies.includes(currencyId.toUpperCase())) {
      return NextResponse.json(
        { error: 'Currency not supported', error_code: 'CURRENCY_NOT_FOUND' },
        { status: 404 },
      );
    }

    const updatedConfig = updateMockQuickDeposit(tenantId, currencyId.toUpperCase(), sortedAmounts);

    const response = {
      config_id: updatedConfig.config_id,
      tenant_id: tenantId,
      currency_id: currencyId.toUpperCase(),
      amounts: sortedAmounts,
      message: 'Quick deposit configuration updated successfully',
      timestamp: Math.floor(Date.now() / 1000),
      request_id: `req-${Math.random().toString(36).slice(2)}`,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error updating quick deposit config:', error);

    if (error instanceof Error) {
      return NextResponse.json(
        { error: error.message, error_code: 'VALIDATION_ERROR' },
        { status: 400 },
      );
    }

    return NextResponse.json(
      { error: 'Internal server error', error_code: 'INTERNAL_ERROR' },
      { status: 500 },
    );
  }
}
