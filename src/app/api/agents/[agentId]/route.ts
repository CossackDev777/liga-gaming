import { getMockAgentByAgentId } from '@/data/mock/Tenant/agentData';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(_: NextRequest, { params }: { params: { agentId: string } }) {
    const { agentId } = await params;
    // const { searchParams } = new URL(req.url);
    // const include = searchParams.getAll("include");
    // const period = searchParams.get('period')?.toLowerCase();
    // const transaction_type = searchParams.get('transaction_type')?.toLowerCase();
    // const transaction_date_from = parseInt(searchParams.get('transaction_date_from') || '1');
    // const transaction_date_to = parseInt(searchParams.get('transaction_date_to') || '1');
    // const transaction_limit = parseInt(searchParams.get('transaction_limit') || '1');

    const agent = await getMockAgentByAgentId(agentId);
    const data = {
        id: agent?.id,
        code: agent?.code,
        name: agent?.name,
        username: agent?.username,
        type: agent?.type,
        status: agent?.status,
        parent: {
            id: agent?.parent.id,
            name: agent?.parent.name,
            type: agent?.parent.type,
        },
        contact: {
            email: agent?.contact.email,
            phone: agent?.contact.phone,
            primary_contact: "John Doe",
            address: "123 Agent Street, City"
        },
        whitelist_ips: [
            "203.0.113.10",
            "198.51.100.5"
        ],
        balance: {
            balances: [
                { "currency": "USD", "amount": 75000.00 },
                { "currency": "EUR", "amount": 50000.00 },
                { "currency": "GBP", "amount": 25000.00 }
            ]
        },
        total_players: 10,
        pt_template_id: "standard-whitelabel",
        pt_template_name: "Standard Whitelabel",
        created_at: 1731503883,
        updated_at: 1742503883,
        last_login: 1742503883,
    }

    if (!agent) {
        return NextResponse.json({ error: 'Agent not found' }, { status: 404 });
    }
    return NextResponse.json(data, { status: 200 });
}