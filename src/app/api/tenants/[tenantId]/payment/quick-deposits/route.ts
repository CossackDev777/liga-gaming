import { getMockQuickDeposits } from '@/data/mock/Payment/paymentConfigData';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest, { params }: { params: Promise<{ tenantId: string }> }) {
  const { tenantId } = await params;

  try {
    const configurations = getMockQuickDeposits(tenantId);

    const response = {
      tenant_id: tenantId,
      configurations,
      timestamp: Math.floor(Date.now() / 1000),
      request_id: `req-${Math.random().toString(36).slice(2)}`,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching quick deposits:', error);
    return NextResponse.json(
      { error: 'Internal server error', error_code: 'INTERNAL_ERROR' },
      { status: 500 },
    );
  }
}
