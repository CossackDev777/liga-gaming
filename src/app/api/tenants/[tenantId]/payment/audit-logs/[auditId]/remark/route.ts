import { updateMockAuditRemark } from '@/data/mock/Payment/paymentLogsData';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ tenantId: string; auditId: string }> },
) {
  const { tenantId, auditId } = await params;

  try {
    // Validate tenantId format (should be UUID or "admin")
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(tenantId) && tenantId !== 'admin') {
      return NextResponse.json(
        {
          error: 'Invalid tenant ID format. Must be a valid UUID or "admin"',
          error_code: 'INVALID_PARAMETER',
        },
        { status: 400 },
      );
    }

    // Validate auditId format (should be UUID or audit-UUID format)
    const auditIdRegex = /^(audit-)?[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!auditIdRegex.test(auditId)) {
      return NextResponse.json(
        {
          error: 'Invalid audit ID format. Must be a valid UUID or audit-UUID format',
          error_code: 'INVALID_PARAMETER',
        },
        { status: 400 },
      );
    }

    // Parse request body
    let requestBody;
    try {
      requestBody = await req.json();
    } catch {
      return NextResponse.json(
        { error: 'Invalid JSON in request body', error_code: 'INVALID_REQUEST_BODY' },
        { status: 400 },
      );
    }

    const { admin_remark } = requestBody;

    // Validate admin_remark
    if (typeof admin_remark !== 'string') {
      return NextResponse.json(
        { error: 'admin_remark must be a string', error_code: 'INVALID_PARAMETER' },
        { status: 400 },
      );
    }

    if (admin_remark.length > 1000) {
      return NextResponse.json(
        {
          error: 'admin_remark exceeds maximum length of 1000 characters',
          error_code: 'REMARK_TOO_LONG',
        },
        { status: 400 },
      );
    }

    // Check required headers
    const authHeader = req.headers.get('Authorization');
    const tenantIdHeader = req.headers.get('X-Tenant-ID');
    const adminUserIdHeader = req.headers.get('X-Admin-User-ID');

    if (!authHeader) {
      return NextResponse.json(
        { error: 'Missing Authorization header', error_code: 'UNAUTHORIZED' },
        { status: 401 },
      );
    }

    if (!tenantIdHeader) {
      return NextResponse.json(
        { error: 'Missing X-Tenant-ID header', error_code: 'MISSING_HEADER' },
        { status: 400 },
      );
    }

    if (!adminUserIdHeader) {
      return NextResponse.json(
        { error: 'Missing X-Admin-User-ID header', error_code: 'MISSING_HEADER' },
        { status: 400 },
      );
    }

    // For demo purposes, we'll use the admin user from header
    const updatedBy = adminUserIdHeader || 'admin@tenant.com';

    // Update the audit remark
    const response = updateMockAuditRemark(tenantId, auditId, admin_remark, updatedBy);

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error updating audit remark:', error);

    if (error instanceof Error) {
      if (error.message === 'AUDIT_NOT_FOUND') {
        return NextResponse.json(
          {
            error: 'Audit entry not found or does not belong to tenant',
            error_code: 'AUDIT_NOT_FOUND',
          },
          { status: 404 },
        );
      }
    }

    return NextResponse.json(
      { error: 'Server error', error_code: 'INTERNAL_ERROR' },
      { status: 500 },
    );
  }
}
