import { NextRequest, NextResponse } from "next/server";

export async function POST(
    req: NextRequest,
    contextPromise: Promise<{ params: { tenantId: string } }>
) {
    const { params } = await contextPromise;
    const tenantId = params.tenantId;
    const body = await req.json();
    console.log(tenantId, body);

    return NextResponse.json({
        amount: 100000.00,
        currency: "USD",
        funding_type: "BANK_TRANSFER",
        external_reference: "WIRE-2024-03-15-001",
        reason: "Monthly platform funding for March 2024 operations",
        metadata: {
            bank_name: "Example Bank",
            approved_by: "CFO",
            invoice_number: "INV-2024-03-001"
        }
    });
}
