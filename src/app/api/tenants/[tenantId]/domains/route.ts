import { getMockDomains } from "@/data/mock/Tenant/domainTableData";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest, { params }: { params: Promise<{ tenantId: string }> }) {
  const { tenantId } = await params;
  console.log(tenantId);
  const { searchParams } = new URL(req.url);

  const search = searchParams.get("search")?.toLowerCase() || "";
  const page = parseInt(searchParams.get("page") || "1");
  const pageSize = parseInt(searchParams.get("page_size") || "10");
  const status = searchParams.get("status")?.split(",") ?? [];

  const allDomains = getMockDomains();

  const filtered = allDomains.filter((item) => {
    const matchedSearch = item.domain.toLowerCase().includes(search)
    const matchedStatus = status.length === 0 || status.includes(item.status.toUpperCase());
    return matchedSearch && matchedStatus;
  })


  const totalCount = filtered.length;
  const totalPages = Math.ceil(totalCount / pageSize);
  const start = (page - 1) * pageSize;
  const end = start + pageSize;

  const paginatedItems = filtered.slice(start, end);

  return NextResponse.json({
    items: paginatedItems,
    total_count: totalCount,
    total_pages: totalPages,
    page,
  });
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ tenantId: string; domainID: string }> }
) {
  const tenantId = await params;
  console.log(tenantId);

  const body = await req.json();

  return NextResponse.json({
    id: 'dom-550e8400-e29b-41d4-a716-446655441234',
    domain: body.domain,
    status: "pending",
    message: "Domain added successfully! DNS records created automatically.",
    dns_status: {
      records_created: true,
      nameservers: ["ivan.ns.cloudflare.com", "reza.ns.cloudflare.com"]
    },
    cloudflare_sync_status: {
      country_rules_applied: true,
      last_synced: 1742503883
    },
  });
}
