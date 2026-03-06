import { getMockAuditLogs } from '@/data/mock/Payment/paymentLogsData';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ tenantId: string }> }
) {
  const { tenantId } = await params;
  const searchParams = req.nextUrl.searchParams;

  // Parse query parameters
  const page = parseInt(searchParams.get('page') || '1');
  const pageSize = parseInt(searchParams.get('page_size') || '20');
  const actionType = searchParams.get('action_type');
  const resourceType = searchParams.get('resource_type');
  const resourceId = searchParams.get('resource_id');
  const userId = searchParams.get('user_id');
  const dateFromStr = searchParams.get('date_from');
  const dateToStr = searchParams.get('date_to');
  const ipAddress = searchParams.get('ip_address');
  const sortBy = searchParams.get('sort_by');
  const sortOrder = searchParams.get('sort_order');

  try {
    // Validation
    if (page < 1) {
      return NextResponse.json(
        { error: 'Page must be greater than 0', error_code: 'INVALID_PARAMETER' },
        { status: 400 }
      );
    }

    if (pageSize < 1 || pageSize > 100) {
      return NextResponse.json(
        { error: 'Page size must be between 1 and 100', error_code: 'INVALID_PARAMETER' },
        { status: 400 }
      );
    }

    // Validate sort parameters
    if (sortBy && !['occurred_at', 'action_type'].includes(sortBy)) {
      return NextResponse.json(
        { error: 'Invalid sort field. Must be occurred_at or action_type', error_code: 'INVALID_PARAMETER' },
        { status: 400 }
      );
    }

    if (sortOrder && !['asc', 'desc'].includes(sortOrder)) {
      return NextResponse.json(
        { error: 'Invalid sort order. Must be asc or desc', error_code: 'INVALID_PARAMETER' },
        { status: 400 }
      );
    }

    // Parse and validate date range
    let dateFrom: number | undefined;
    let dateTo: number | undefined;

    if (dateFromStr) {
      dateFrom = parseInt(dateFromStr);
      if (isNaN(dateFrom) || dateFrom < 0) {
        return NextResponse.json(
          { error: 'Invalid date_from format. Must be a valid Unix timestamp', error_code: 'INVALID_PARAMETER' },
          { status: 400 }
        );
      }
    }

    if (dateToStr) {
      dateTo = parseInt(dateToStr);
      if (isNaN(dateTo) || dateTo < 0) {
        return NextResponse.json(
          { error: 'Invalid date_to format. Must be a valid Unix timestamp', error_code: 'INVALID_PARAMETER' },
          { status: 400 }
        );
      }
    }

    // Validate date range doesn't exceed 90 days
    if (dateFrom && dateTo) {
      if (dateTo <= dateFrom) {
        return NextResponse.json(
          { error: 'date_to must be after date_from', error_code: 'INVALID_DATE_RANGE' },
          { status: 400 }
        );
      }

      const daysDiff = (dateTo - dateFrom) / (24 * 60 * 60); // Convert seconds to days
      if (daysDiff > 90) {
        return NextResponse.json(
          { error: 'Date range cannot exceed 90 days', error_code: 'INVALID_DATE_RANGE' },
          { status: 400 }
        );
      }
    }

    // Validate resource_id format (should be UUID if provided)
    if (resourceId) {
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      if (!uuidRegex.test(resourceId)) {
        return NextResponse.json(
          { error: 'Invalid resource_id format. Must be a valid UUID', error_code: 'INVALID_PARAMETER' },
          { status: 400 }
        );
      }
    }

    // Validate user_id format (should be UUID if provided)
    if (userId) {
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      if (!uuidRegex.test(userId)) {
        return NextResponse.json(
          { error: 'Invalid user_id format. Must be a valid UUID', error_code: 'INVALID_PARAMETER' },
          { status: 400 }
        );
      }
    }

    // Validate IP address format if provided
    if (ipAddress) {
      const ipRegex = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
      if (!ipRegex.test(ipAddress)) {
        return NextResponse.json(
          { error: 'Invalid IP address format', error_code: 'INVALID_PARAMETER' },
          { status: 400 }
        );
      }
    }

    const response = getMockAuditLogs(tenantId, {
      action_type: actionType || undefined,
      resource_type: resourceType || undefined,
      resource_id: resourceId || undefined,
      user_id: userId || undefined,
      date_from: dateFrom,
      date_to: dateTo,
      ip_address: ipAddress || undefined,
      page,
      page_size: pageSize,
      sort_by: sortBy || undefined,
      sort_order: sortOrder || undefined,
    });

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching audit logs:', error);
    return NextResponse.json(
      { error: 'Server error', error_code: 'INTERNAL_ERROR' },
      { status: 500 }
    );
  }
}