import { getMockAgents } from '@/data/mock/Tenant/agentData';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get('page') || '1');
    const pageSize = parseInt(searchParams.get('page_size') || '20');
    const search = searchParams.get('search')?.toLowerCase() || '';
    // const status = searchParams.get('status')?.toLowerCase() || '';
    // const parentId = searchParams.get('parent_id')?.toLowerCase() || '';
    // const minBalance = Number(searchParams.get('min_balance'));
    // const maxBalance = Number(searchParams.get('max_balance'));
    // const sortBay = searchParams.get('sort_by')?.toLowerCase || '';
    // const sortDir = searchParams.get('sort_dir')?.toLowerCase || '';
    // const include = searchParams.get('include') || [];

    const allAgents = getMockAgents();
    const filtered = allAgents.filter((item) => {
        const matchedSearch = item.name.toLowerCase().includes(search)
        return (
            matchedSearch
        )
    })
    return NextResponse.json({
        agents: filtered,
        summary: {
            total_agents: filtered.length,
            total_balance: 11700000.00,
            total_players: 45230
        },
        page: page,
        page_size: pageSize,
        total_count: 156,
        total_pages: 8,
    })
}
export async function POST(req: NextRequest) {
    const body = await req.json();

    return NextResponse.json({
        success: true,
        message: "Agent created successfully",
        agent_id: "990e8400-e29b-41d4-a716-446777440234",
        agent_name: body.name,
        agent_code: body.code,
        agent_credentials: {
            username: body.agent_username,
            password: body.agent_password,
            login_url: "https://agent.ligagaming.com",
            note: "Please save these credentials securely. The password cannot be retrieved later."
        },
        wallet_id: "wallet-123456",
        initial_balance: body.initial_credit_transfer,
        initial_balance_currency: body.initial_balance_currency,
        transfer_transaction_id: "txn-789012",
    });
}
export async function PUT(req: NextRequest) {
    const body = await req.json();
    console.log("Update agent:", body);

    return NextResponse.json({
        success: true,
        message: "Agent updated successfully",
    });
}