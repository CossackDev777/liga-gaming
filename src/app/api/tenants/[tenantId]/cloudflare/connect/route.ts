import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest, { params }: { params: { tenantId: string } }) {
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
