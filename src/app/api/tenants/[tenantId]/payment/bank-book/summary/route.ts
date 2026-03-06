import { getMockBankBookSummary } from '@/data/mock/Payment/bankBookData';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest, { params }: { params: Promise<{ tenantId: string }> }) {
  const { tenantId } = await params;
  const { searchParams } = new URL(req.url);

  try {
    const period = searchParams.get('period') || 'today';
    const startDate = searchParams.get('start_date');
    const endDate = searchParams.get('end_date');
    const accountId = searchParams.get('account_id') || undefined;
    const currency = searchParams.get('currency') || undefined;

    // Validate custom period
    if (period === 'custom' && (!startDate || !endDate)) {
      return NextResponse.json(
        {
          error: 'start_date and end_date required for custom period',
          error_code: 'INVALID_PERIOD',
        },
        { status: 400 },
      );
    }

    const summary = getMockBankBookSummary(tenantId, {
      period,
      startDate: startDate ? parseInt(startDate) : undefined,
      endDate: endDate ? parseInt(endDate) : undefined,
      accountId,
      currency,
    });

    return NextResponse.json(summary);
  } catch (error) {
    console.error('Error fetching bank book summary:', error);
    return NextResponse.json(
      { error: 'Internal server error', error_code: 'INTERNAL_ERROR' },
      { status: 500 },
    );
  }
}
