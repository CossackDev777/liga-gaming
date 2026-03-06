import { getMockDomains } from "@/data/mock/Tenant/domainTableData";
import { NextRequest, NextResponse } from "next/server";

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ tenantId: string; domain: string }> }
) {
  const { domain } = await params

  return NextResponse.json({
    domain,
    status: "deleted",
    message: "Domain deleted successfully",
    timestamp: Date.now(),
    request_id: "req-delete-123"
  });
}


export async function GET(
  _: NextRequest,
  { params }: { params: Promise<{ tenantId: string, domainId: string }> }
) {
  const { domainId } = await params;
  const allDomains = getMockDomains();
  const domain = allDomains.find((d) => d.id === domainId);

  return Response.json({
    id: domain?.id,
    domain: domain?.domain,
    type: domain?.type,
    status: domain?.status,
    ssl_status: "active",
    ssl_expires_at: 1758059883,
    cloudflare_account: {
      id: "cf-conn-123",
      email: "admin@example.com",
    },
    allowed_countries: domain?.allowed_countries ?? [],
    redirect_url: domain?.redirect_url ?? null,
    default_affiliate_code: domain?.default_affiliate_code ?? null,
    validation_status: "active",
    validation_method: "http",
    created_at: 1742503883,
    updated_at: 1742507483,
    last_sync_at: 1742511083
  })
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ tenantId: string; domain: string }> }
) {
  const { tenantId, domain } = await params;
  console.log(tenantId, domain);

  return NextResponse.json({
    domain: "promo.example.com",
    status: "updated",
    message: "Domain settings updated successfully",
    updated_at: 1742507483,
  });
}
