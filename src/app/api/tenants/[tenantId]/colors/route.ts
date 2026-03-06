import { NextRequest, NextResponse } from 'next/server';
import { getMockColorsByTenantId } from "@/data/mock/Tenant/settingsData";

export async function GET(req: NextRequest, { params }: { params:  Promise<{ tenantId: string }> }) {
  const { tenantId } = await params;
  const tenant = await getMockColorsByTenantId(tenantId);

  if (!tenant) {
    return NextResponse.json({ error: 'Tenant not found' }, { status: 404 });
  }
  return NextResponse.json(tenant, { status: 200 });
}

export async function PUT(req: NextRequest, { params }: { params:  Promise<{ tenantId: string; }> }) {
  const { tenantId } = await params;
  const colorsRequest = await req.json();
  return NextResponse.json({
    tenant_id: tenantId,
    colors: colorsRequest.colors,
    validation: {
      valid: true,
      warnings: ['']
    },
    cache_cleared: true,
    css_regenerated: true,
    updated_at: Date.now(),
    updated_by: tenantId,
  })
}