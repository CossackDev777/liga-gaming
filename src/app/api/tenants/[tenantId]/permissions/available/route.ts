import { NextRequest, NextResponse } from 'next/server';
import { getMockAvailablePermissions } from '@/data/mock/User/permissionTableData';

export async function GET(req: NextRequest, { params }: { params: Promise<{ tenantId: string }> }) {
  await params;
  const searchParams = req.nextUrl.searchParams;
  const categoryFilter = searchParams.get('category');

  try {
    let categories = getMockAvailablePermissions();

    if (categoryFilter) {
      categories = categories.filter((cat) => cat.category === categoryFilter);

      if (categories.length === 0) {
        return NextResponse.json(
          { error: 'Invalid category filter', error_code: 'INVALID_CATEGORY' },
          { status: 400 },
        );
      }
    }

    const totalPermissions = categories.reduce((total, category) => {
      return total + category.permissions.length;
    }, 0);

    const response = {
      categories,
      total_permissions: totalPermissions,
      timestamp: Math.floor(Date.now() / 1000),
      request_id: `req-${Math.random().toString(36).slice(2)}`,
    };

    return NextResponse.json(response);
  } catch {
    return NextResponse.json(
      { error: 'Internal server error', error_code: 'INTERNAL_ERROR' },
      { status: 500 },
    );
  }
}
