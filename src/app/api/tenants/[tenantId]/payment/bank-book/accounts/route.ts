import { getMockBankAccounts } from '@/data/mock/Payment/bankBookData';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest, { params }: { params: Promise<{ tenantId: string }> }) {
  const { tenantId } = await params;
  const { searchParams } = new URL(req.url);

  try {
    const currency = searchParams.get('currency') || undefined;
    const status = searchParams.get('status') || undefined;
    const type = searchParams.get('type') || 'all';

    const accounts = getMockBankAccounts(tenantId, { currency, status, type });

    return NextResponse.json({
      accounts,
      timestamp: Math.floor(Date.now() / 1000),
      request_id: `req-${Math.random().toString(36).slice(2)}`,
    });
  } catch (error) {
    console.error('Error fetching bank accounts:', error);
    return NextResponse.json(
      { error: 'Internal server error', error_code: 'INTERNAL_ERROR' },
      { status: 500 },
    );
  }
}
