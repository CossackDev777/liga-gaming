import { reconcileBankBookEntries } from '@/data/mock/Payment/bankBookData';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ tenantId: string }> },
) {
  const { tenantId } = await params;

  try {
    const body = await req.json();
    const { transaction_ids } = body;

    // Validate request
    if (!transaction_ids || !Array.isArray(transaction_ids) || transaction_ids.length === 0) {
      return NextResponse.json(
        { error: 'transaction_ids array is required', error_code: 'MISSING_TRANSACTION_IDS' },
        { status: 400 },
      );
    }

    if (transaction_ids.length > 100) {
      return NextResponse.json(
        { error: 'Cannot reconcile more than 100 entries at once', error_code: 'TOO_MANY_ENTRIES' },
        { status: 400 },
      );
    }

    const result = reconcileBankBookEntries(tenantId, transaction_ids);

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error reconciling bank book entries:', error);

    if (error instanceof Error) {
      if (error.message.includes('not found')) {
        return NextResponse.json(
          { error: error.message, error_code: 'ENTRIES_NOT_FOUND' },
          { status: 404 },
        );
      }
      if (error.message.includes('already reconciled')) {
        return NextResponse.json(
          { error: error.message, error_code: 'ALREADY_RECONCILED' },
          { status: 409 },
        );
      }
    }

    return NextResponse.json(
      { error: 'Internal server error', error_code: 'INTERNAL_ERROR' },
      { status: 500 },
    );
  }
}
