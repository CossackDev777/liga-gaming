import {
  getMockPaymentConfig,
  updateMockPaymentConfig,
  PaymentConfigUpdateRequest,
} from '@/data/mock/Payment/paymentConfigData';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest, { params }: { params: Promise<{ tenantId: string }> }) {
  const { tenantId } = await params;

  try {
    const config = getMockPaymentConfig(tenantId);

    const response = {
      tenant_id: tenantId,
      tenant_name: 'Premium Casino',
      parent_tenant_id: null,
      payment_config: config,
      last_updated: Math.floor(Date.now() / 1000) - 3600,
      updated_by: 'admin-123',
      timestamp: Math.floor(Date.now() / 1000),
      request_id: `req-${Math.random().toString(36).slice(2)}`,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching payment config:', error);
    return NextResponse.json(
      { error: 'Internal server error', error_code: 'INTERNAL_ERROR' },
      { status: 500 },
    );
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ tenantId: string }> },
) {
  const { tenantId } = await params;

  try {
    const body: PaymentConfigUpdateRequest = await req.json();

    if (body.deposit) {
      const { deposit } = body;

      if (deposit.min_amount) {
        Object.values(deposit.min_amount).forEach((amount) => {
          if (amount <= 0) {
            throw new Error('Minimum amounts must be positive');
          }
        });
      }

      if (deposit.max_amount && deposit.min_amount) {
        Object.keys(deposit.max_amount).forEach((currency) => {
          if (
            deposit.min_amount![currency] &&
            deposit.max_amount![currency] <= deposit.min_amount![currency]
          ) {
            throw new Error(`Maximum amount must be greater than minimum amount for ${currency}`);
          }
        });
      }

      if (deposit.daily_limit && deposit.max_amount) {
        Object.keys(deposit.daily_limit).forEach((currency) => {
          if (
            deposit.max_amount![currency] &&
            deposit.daily_limit![currency] < deposit.max_amount![currency]
          ) {
            throw new Error(
              `Daily limit must be greater than or equal to maximum amount for ${currency}`,
            );
          }
        });
      }
    }

    if (body.withdrawal) {
      const { withdrawal } = body;

      if (withdrawal.min_amount) {
        Object.values(withdrawal.min_amount).forEach((amount) => {
          if (amount <= 0) {
            throw new Error('Minimum amounts must be positive');
          }
        });
      }

      if (withdrawal.max_amount && withdrawal.min_amount) {
        Object.keys(withdrawal.max_amount).forEach((currency) => {
          if (
            withdrawal.min_amount![currency] &&
            withdrawal.max_amount![currency] <= withdrawal.min_amount![currency]
          ) {
            throw new Error(`Maximum amount must be greater than minimum amount for ${currency}`);
          }
        });
      }

      if (withdrawal.daily_limit && withdrawal.max_amount) {
        Object.keys(withdrawal.daily_limit).forEach((currency) => {
          if (
            withdrawal.max_amount![currency] &&
            withdrawal.daily_limit![currency] < withdrawal.max_amount![currency]
          ) {
            throw new Error(
              `Daily limit must be greater than or equal to maximum amount for ${currency}`,
            );
          }
        });
      }
    }

    updateMockPaymentConfig(tenantId, body);

    const response = {
      success: true,
      message: 'Tenant payment configuration updated successfully',
      timestamp: Math.floor(Date.now() / 1000),
      request_id: `req-${Math.random().toString(36).slice(2)}`,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error updating payment config:', error);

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
