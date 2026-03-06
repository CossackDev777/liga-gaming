import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest, { params }: { params: Promise<{ tenantId: string }> }) {
  const { tenantId } = await params;
  console.log(tenantId);
  const { searchParams } = new URL(req.url);

  const search = searchParams.get("search")?.toLowerCase() || "";
  const page = parseInt(searchParams.get("page") || "1");
  const pageSize = parseInt(searchParams.get("page_size") || "10");
  const status = searchParams.get("status")?.split(",") ?? [];
  const permissions_valid = searchParams.get("permissions_valid")?.split(",") ?? [];

  const allAccounts = [
    {
      id: "cf-conn-123",
      account_email: "admin@example.com",
      status: "connected",
      connected_at: 1742503883,
      last_sync: 1742507483,
      permissions_valid: true,
    },
    {
      id: "cf-conn-456",
      account_email: "backup@example.com",
      status: "connected",
      connected_at: 1742503883,
      last_sync: 1742503883,
      permissions_valid: true,
    },
    {
      id: "cf-conn-457",
      account_email: "backup1@example.com",
      status: "connected",
      connected_at: 1742503883,
      last_sync: 1742503883,
      permissions_valid: true,
    },
    {
      id: "cf-conn-458",
      account_email: "backup2@example.com",
      status: "connected",
      connected_at: 1742503883,
      last_sync: 1742503883,
      permissions_valid: true,
    },
    {
      id: "cf-conn-459",
      account_email: "backup3@example.com",
      status: "connected",
      connected_at: 1742503883,
      last_sync: 1742503883,
      permissions_valid: true,
    },
    {
      id: "cf-conn-460",
      account_email: "backup4@example.com",
      status: "connected",
      connected_at: 1742503883,
      last_sync: 1742503883,
      permissions_valid: true,
    },

  ];

  const filtered = allAccounts.filter((item) => {
    const matchedSearch = item.account_email.toLowerCase().includes(search)
    const matchedStatus = status.length === 0 || status.includes(item.status.toUpperCase());
    const matchedPermissionsValid = permissions_valid.length === 0 || permissions_valid.includes((item.permissions_valid ? "true" : "false").toUpperCase());
    return (
      matchedSearch &&
      matchedStatus &&
      matchedPermissionsValid
    )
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

export async function POST(req: NextRequest, { params }: { params:  Promise<{ tenantId: string }> }) {
  const { tenantId } = await params;
  const body = await req.json();

  return NextResponse.json({
    message: "Cloudflare saved successfully",
    data: {
      tenantId,
      ...body,
    },
  });
}
