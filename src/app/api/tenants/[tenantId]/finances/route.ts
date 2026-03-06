import { NextRequest } from "next/server";

export async function GET(_: NextRequest, context: { params: { tenantId: string } }) {
    const tenantId = context.params.tenantId;
    console.log(tenantId)

    return Response.json({
        tenant_id: "990e8400-e29b-41d4-a716-446655440003",
        balances: [
            { currency: "USD", balance: 125000.00 },
            { currency: "EUR", balance: 85000.00 },
            { currency: "GBP", balance: 45000.00 }
        ],
        total_usd_equivalent: 255000.00,
        recent_transactions: {
            items: [
                {
                    id: "txn-789012",
                    type: "deposit",
                    amount: 50000.00,
                    currency: "USD",
                    balance_after: 125000.00,
                    description: "Admin funding",
                    performed_by: "admin-123",
                    created_at: 1742503883
                },
                {
                    id: "txn-789013",
                    type: "withdraw",
                    amount: 25000.00,
                    currency: "USD",
                    balance_after: 75000.00,
                    description: "Agent payout",
                    performed_by: "admin-456",
                    created_at: 1742403883
                }
            ],
            page: 1,
            page_size: 10,
            total_count: 45,
            total_pages: 5
        },
    })
}