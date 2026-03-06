import { getMockBankBookEntries, BankBookFilters } from '@/data/mock/Payment/bankBookData';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest, { params }: { params: Promise<{ tenantId: string }> }) {
  const { tenantId } = await params;
  const { searchParams } = new URL(req.url);

  try {
    // Parse query parameters
    const startDate = parseInt(searchParams.get('start_date') || '0');
    const endDate = parseInt(searchParams.get('end_date') || String(Math.floor(Date.now() / 1000)));
    const accountId = searchParams.get('account_id');
    const accountType = searchParams.get('account_type') as 'bank' | 'gateway';
    const transactionType = searchParams.get('transaction_type') || undefined;
    const currency = searchParams.get('currency') || undefined;
    const reference = searchParams.get('reference') || undefined;
    const page = parseInt(searchParams.get('page') || '1');
    const pageSize = parseInt(searchParams.get('page_size') || '20');
    const sortBy = searchParams.get('sort_by') || 'created_at';
    const sortOrder = searchParams.get('sort_order') || 'desc';

    // Validate required parameters
    if (!accountId || !accountType) {
      return NextResponse.json(
        { error: 'account_id and account_type are required', error_code: 'MISSING_PARAMETERS' },
        { status: 400 },
      );
    }

    // Validate date range
    if (startDate >= endDate) {
      return NextResponse.json(
        { error: 'start_date must be less than end_date', error_code: 'INVALID_DATE_RANGE' },
        { status: 400 },
      );
    }

    // Check date range limit (90 days)
    const daysDiff = (endDate - startDate) / (24 * 60 * 60);
    if (daysDiff > 90) {
      return NextResponse.json(
        { error: 'Date range cannot exceed 90 days', error_code: 'DATE_RANGE_TOO_LARGE' },
        { status: 400 },
      );
    }

    const filters: BankBookFilters = {
      startDate,
      endDate,
      accountId,
      accountType,
      transactionType,
      currency,
      reference,
      page,
      pageSize,
      sortBy,
      sortOrder: sortOrder as 'asc' | 'desc',
    };

    const result = getMockBankBookEntries(tenantId, filters);

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error fetching bank book entries:', error);
    return NextResponse.json(
      { error: 'Internal server error', error_code: 'INTERNAL_ERROR' },
      { status: 500 },
    );
  }
}
