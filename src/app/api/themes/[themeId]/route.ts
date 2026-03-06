import { NextRequest, NextResponse } from 'next/server';
import { getMockThemeByThemeId } from '@/data/mock/Tenant/themeTableData';

export async function GET(req: NextRequest, { params }: { params: { themeId: string } }) {
  const { themeId } = await params;
  const theme = await getMockThemeByThemeId(themeId);

  if (!theme) {
    return NextResponse.json({ error: 'Theme not found' }, { status: 404 });
  }
  return NextResponse.json(theme, { status: 200 });
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { themeId: string; } }
) {
  const { themeId } = await params;
  console.log(themeId);
  const body = await req.json();
  return NextResponse.json({
    id: body.id,
    name: body.name,
    description: body.description,
    status: body.status,
    message: "Theme configuration updated successfully",
    changes_applied: [
      "Description updated",
      "Origin domain changed to sports-theme-v2-alb-345678.us-east-1.elb.amazonaws.com",
      "Health check path updated to /health"
    ],
    cache_invalidation_id: "I2J3K4L5M6",
    updated_at: Date.now(),
  });
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ themeId: string }> }
) {
  const { themeId } = await params

  return NextResponse.json({
    id: themeId,
    name: "Legacy Theme",
    status: "deleted",
    message: "Theme deleted successfully",
    cloudfront_cleanup: true,
    deleted_at: 1742503883,
    deleted_by: "admin-123",
  })
}
