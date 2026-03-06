import { NextRequest, NextResponse } from 'next/server';
import { getMockTenantByTenantId } from "@/data/mock/Tenant/tenantTableData";

export async function GET(req: NextRequest, { params }: { params: { tenantId: string } }) {
  const { tenantId } = await params;
  const tenant = await getMockTenantByTenantId(tenantId);

  if (!tenant) {
    return NextResponse.json({ error: 'Tenant not found' }, { status: 404 });
  }
  return NextResponse.json(tenant, { status: 200 });
}
export async function PUT(
  req: NextRequest,
  { params }: { params: { tenantId: string; domain: string } }
) {
  const { tenantId, domain } = await params;
  console.log(domain);
  return NextResponse.json({
    success: true,
    message: "Tenant updated successfully",
    tenant_id: tenantId,
    tenant_code: "WL001",
    fields_updated: [
      "status",
      "pt_template_id",
      "timezone",
      "accepted_currencies",
      "theme_id",
      "system_access",
      "whitelist_ips",
      "root_admin_password"
    ],
    updated_at: Date.now(),
    updated_by: "admin-123",
  });
}