import {
  getMockPaymentTypes,
  updateMockPaymentTypes,
  PaymentTypesUpdateRequest,
} from '@/data/mock/Payment/paymentConfigData';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest, { params }: { params: Promise<{ tenantId: string }> }) {
  const { tenantId } = await params;

  try {
    const paymentTypes = getMockPaymentTypes(tenantId);

    const response = {
      tenant_id: tenantId,
      ...paymentTypes,
      timestamp: Math.floor(Date.now() / 1000),
      request_id: `req-${Math.random().toString(36).slice(2)}`,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching payment types:', error);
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
    const body: PaymentTypesUpdateRequest = await req.json();

    // Validate that at least one payment type is enabled
    if (body.accepts_fiat === false && body.accepts_crypto === false) {
      return NextResponse.json(
        {
          error: 'At least one payment type must be enabled',
          error_code: 'INVALID_PAYMENT_TYPES',
        },
        { status: 400 },
      );
    }

    const updatedTypes = updateMockPaymentTypes(tenantId, body);

    const response = {
      tenant_id: tenantId,
      accepts_fiat: updatedTypes.accepts_fiat,
      accepts_crypto: updatedTypes.accepts_crypto,
      message: 'Payment type configuration updated successfully',
      timestamp: Math.floor(Date.now() / 1000),
      request_id: `req-${Math.random().toString(36).slice(2)}`,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error updating payment types:', error);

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
